package app.driftward;

import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.ConnectivityManager;
import android.os.Build;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Finds a newer version among the releases on GitHub, downloads it on Wi-Fi and installs it once the player has left the game.
 * The first time Android asks for a yes; from the second time on (Android 12 and newer) it goes by itself.
 * Android refuses every update that is not signed with the key of the installed version.
 * All the work runs on one thread, one thing after another, so two updates can never cross.
 */
public class Updater extends BroadcastReceiver {
    private static final long EVERY = 6 * 3600_000L, AWAY = 60_000L;
    private static final int JOB = 7;
    private static final ExecutorService LINE = Executors.newSingleThreadExecutor();

    /** "", checking, current, offline, found, loading, ready, asking, failed, blocked, off */
    private static volatile String stage = "";
    private static volatile int percent;
    private static volatile boolean quiet;
    private static volatile Release next;
    /** told of every change; the game on screen */
    static volatile Runnable watcher;

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("updates", Context.MODE_PRIVATE); }
    static boolean auto(Context c) { return prefs(c).getBoolean("auto", true); }
    private static boolean test(Context c) { return c.getPackageName().endsWith(".test"); }
    private static File file(Context c, Release r) { return new File(c.getCacheDir(), "update-" + r.code + ".apk"); }

    private static PackageInfo mine(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
        } catch (PackageManager.NameNotFoundException e) {
            throw new IllegalStateException(e);
        }
    }

    private static void set(String s) {
        stage = s;
        Runnable w = watcher;
        if (w != null) w.run();
    }

    /** Always whole: every field is there in every stage. */
    static String state(Context c) {
        try {
            Release n = next;
            PackageInfo me = mine(c);
            return new JSONObject().put("version", me.versionName).put("stage", test(c) ? "off" : stage).put("percent", percent).put("auto", auto(c))
                    .put("name", n == null ? "" : n.version).put("size", n == null ? 0 : n.size).put("notes", n == null ? "" : n.notes).put("news", news(c, me.versionName))
                    .put("fresh", me.getLongVersionCode() > prefs(c).getLong("seen", me.getLongVersionCode())).toString();
        } catch (JSONException e) {
            throw new IllegalStateException(e); // cannot happen with these values
        }
    }

    /** What is new in the version that is installed, kept from when it was still the next one. */
    private static String news(Context c, String version) {
        try {
            JSONObject o = new JSONObject(prefs(c).getString("list", "{}"));
            return version.equals(o.optString("version")) ? o.optString("notes") : "";
        } catch (JSONException e) {
            return "";
        }
    }

    /** The game has said that this version is new here. */
    static void seen(Context c) { prefs(c).edit().putLong("seen", mine(c).getLongVersionCode()).apply(); }

    static void setAuto(final Context c, boolean on) {
        prefs(c).edit().putBoolean("auto", on).apply();
        set(stage);
        if (on) check(c, false);
    }

    private static Release read(Context c, String json) throws JSONException {
        JSONObject o = new JSONObject(json);
        return Release.of(o.getString("version"), o.getLong("code"), o.getString("apk"), o.getLong("size"), o.getString("sha256"),
                o.optString("notes"), o.optInt("minSdk"), mine(c).getLongVersionCode(), Build.VERSION.SDK_INT);
    }

    /** Is the file of this release here, and whole? */
    private static boolean have(Context c, Release r) {
        File f = file(c, r);
        if (f.length() != r.size) return false;
        try (InputStream in = new BufferedInputStream(new FileInputStream(f))) {
            Release.copy(in, null, r.size, r.sha256, null);
            return true;
        } catch (IOException e) {
            f.delete();
            return false;
        }
    }

    /** What the last check found counts until the next one, also without internet. */
    private static void remember(Context c) {
        if (next != null) return;
        String old = prefs(c).getString("list", null);
        if (old != null) try {
            next = read(c, old);
        } catch (JSONException ignored) {
        }
        // files of versions that are no longer wanted
        File[] all = c.getCacheDir().listFiles();
        if (all != null) for (File f : all) if (f.getName().startsWith("update-") && (next == null || !f.equals(file(c, next)))) f.delete();
    }

    /** At the start, on coming back, and by the button (now). */
    static void check(Context context, final boolean now) {
        final Context c = context.getApplicationContext();
        if (test(c)) return;
        LINE.execute(new Runnable() { @Override public void run() {
            if (stage.equals("asking") && !now) return;
            if (!prefs(c).contains("seen")) seen(c);
            remember(c);
            long age = System.currentTimeMillis() - prefs(c).getLong("at", 0);
            boolean due = now || age < 0 || age >= EVERY, offline = false;
            if (due) {
                set("checking");
                try {
                    HttpURLConnection h = open(Release.LIST);
                    String s;
                    try (InputStream in = h.getInputStream()) {
                        s = text(in);
                    } finally {
                        h.disconnect();
                    }
                    next = read(c, s);
                    prefs(c).edit().putString("list", s).putLong("at", System.currentTimeMillis()).apply();
                } catch (IOException | JSONException | RuntimeException e) {
                    offline = true;
                }
            }
            Release n = next;
            if (n == null) { set(offline ? "offline" : "current"); return; }
            if (have(c, n)) { set("ready"); return; }
            set("found");
            if (auto(c) && !offline && free(c)) load(c, n);
        } });
    }

    /** The connection costs nothing (Wi-Fi). On mobile data the player decides. */
    private static boolean free(Context c) {
        ConnectivityManager m = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
        return m != null && m.getActiveNetwork() != null && !m.isActiveNetworkMetered();
    }

    private static boolean load(Context c, Release n) {
        percent = 0;
        set("loading");
        File f = file(c, n), part = new File(f.getPath() + ".part");
        try {
            if (c.getCacheDir().getUsableSpace() < n.size * 3) throw new IOException("no room");
            HttpURLConnection h = open(n.apk);
            try (InputStream in = h.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                Release.copy(in, out, n.size, n.sha256, new Release.Progress() { @Override public void at(int p) { percent = p; set("loading"); } });
            } finally {
                h.disconnect();
            }
            if (!part.renameTo(f)) throw new IOException("rename");
            set("ready");
            return true;
        } catch (IOException | RuntimeException e) {
            part.delete();
            set("failed");
            return false;
        }
    }

    /** The Update button: downloads when it must, then installs at once. */
    static void install(Context context) {
        final Context c = context.getApplicationContext();
        if (test(c)) return;
        LINE.execute(new Runnable() { @Override public void run() {
            remember(c);
            Release n = next;
            if (n == null) { set("current"); return; }
            if (have(c, n) || load(c, n)) commit(c, n, false);
        } });
    }

    /** The player left. A minute later the update goes in, unless he is back; a job, because Android puts apps that are away to sleep. */
    static void left(Context c) {
        JobScheduler s = c.getSystemService(JobScheduler.class);
        if (s == null || test(c) || !auto(c) || !stage.equals("ready")) return;
        s.schedule(new JobInfo.Builder(JOB, new ComponentName(c, Later.class)).setMinimumLatency(AWAY).setOverrideDeadline(AWAY * 5).build());
    }

    static void back(Context c) {
        JobScheduler s = c.getSystemService(JobScheduler.class);
        if (s != null) s.cancel(JOB);
        if (stage.equals("asking")) set("ready"); // he came back without a yes; the button stays
    }

    public static class Later extends JobService {
        @Override public boolean onStartJob(final JobParameters p) {
            final Context c = getApplicationContext();
            LINE.execute(new Runnable() { @Override public void run() {
                remember(c);
                Release n = next;
                if (n != null && auto(c) && !MainActivity.visible && have(c, n)) commit(c, n, true);
                jobFinished(p, false);
            } });
            return true;
        }

        @Override public boolean onStopJob(JobParameters p) { return false; }
    }

    private static void commit(Context c, Release n, boolean silent) {
        quiet = silent;
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        int id = -1;
        try {
            for (PackageInstaller.SessionInfo old : pi.getMySessions()) pi.abandonSession(old.getSessionId()); // left over from an earlier try
            PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            p.setAppPackageName(c.getPackageName());
            p.setSize(n.size);
            if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
            id = pi.createSession(p);
            try (PackageInstaller.Session s = pi.openSession(id)) {
                try (InputStream in = new FileInputStream(file(c, n)); OutputStream o = s.openWrite("app", 0, n.size)) {
                    Release.copy(in, o, n.size, n.sha256, null);
                    s.fsync(o);
                }
                if (silent && MainActivity.visible) throw new IOException("he is back");
                set("asking");
                int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0); // Android writes its answer into it
                s.commit(PendingIntent.getBroadcast(c, id, new Intent(c, Updater.class).putExtra("quiet", silent), flags).getIntentSender());
            }
        } catch (IOException | RuntimeException e) {
            if (id >= 0) try {
                pi.abandonSession(id);
            } catch (RuntimeException ignored) {
            }
            set(silent ? "ready" : "failed");
        }
    }

    private static HttpURLConnection open(String name) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(Release.BASE + name).openConnection();
        h.setConnectTimeout(10_000);
        h.setReadTimeout(20_000);
        h.setUseCaches(false);
        h.setRequestProperty("User-Agent", "Driftward");
        h.setRequestProperty("Accept-Encoding", "identity");
        if (h.getResponseCode() != 200) {
            h.disconnect();
            throw new IOException("http " + h.getResponseCode());
        }
        return h;
    }

    private static String text(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[4096];
        for (int r; (r = in.read(b)) >= 0; ) {
            o.write(b, 0, r);
            if (o.size() > 65536) throw new IOException("too long");
        }
        return o.toString("UTF-8");
    }

    /** Android's answer to an install. */
    @Override public void onReceive(Context c, Intent i) {
        int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (ask == null || i.getBooleanExtra("quiet", quiet) || !MainActivity.visible) { // nobody is looking: the button waits for him
                set("ready");
                return;
            }
            try {
                c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            } catch (RuntimeException e) {
                set("ready");
            }
        } else if (s == PackageInstaller.STATUS_SUCCESS) {
            set("current");
        } else if (s == PackageInstaller.STATUS_FAILURE_ABORTED) {
            set("ready"); // he said no; the button stays
        } else {
            set(s == PackageInstaller.STATUS_FAILURE_BLOCKED ? "blocked" : "failed");
        }
    }
}
