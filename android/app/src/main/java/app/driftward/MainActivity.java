package app.driftward;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import org.json.JSONObject;

/**
 * The game's page on the whole screen. The files come out of the app itself, under http://localhost/, so everything plays without
 * internet. The address must never change: the player's hero is kept under it.
 */
public class MainActivity extends Activity {
    static final String HOME = "http://localhost/";
    private static final int PICK = 1, WRITE = 2, OLDEST = 111; // the page needs :has() (105) and color-mix() (111)
    static volatile boolean visible;

    private WebView web;
    private Near near;
    private ValueCallback<Uri[]> picked;
    private String writing;
    private boolean out; // in a file window that we opened ourselves
    private String edges = "0,0,0,0";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        PackageInfo v = WebView.getCurrentWebViewPackage();
        int n = 0;
        if (v != null && v.versionName != null) try {
            n = Integer.parseInt(v.versionName.split("\\.")[0]);
        } catch (NumberFormatException e) {
            n = OLDEST; // an unusual name: let it try
        }
        if (n < OLDEST) {
            tooOld();
            return;
        }
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x19, 0x14, 0x20));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100); // the game has a text size of its own; the phone's would break its panels
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "DriftNative");
        final AssetManager files = getAssets();
        near = new Near(this, new Door.Files() { @Override public InputStream open(String name) throws IOException { return files.open(name); } });
        web.addJavascriptInterface(near, "DriftNear");
        web.setWebViewClient(new Files());
        web.setWebChromeClient(new Chooser());
        web.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View x, WindowInsets i) {
                room(i);
                return x.onApplyWindowInsets(i);
            }
        });
        setContentView(web);
        whole();
        web.loadUrl(HOME);
        Updater.watcher = new Runnable() { @Override public void run() { tell(); } };
        Updater.check(this, false);
    }

    private void tooOld() {
        TextView t = new TextView(this);
        t.setText("Driftward needs a newer Android System WebView. Update it in the Play Store, then open the game again.");
        t.setTextSize(18);
        t.setTextColor(Color.rgb(0xf4, 0xea, 0xd0));
        t.setGravity(Gravity.CENTER);
        t.setPadding(64, 64, 64, 64);
        t.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) {
            leave(Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.webview"));
        } });
        setContentView(t);
    }

    /** The whole screen, the bars come back with a swipe. */
    private void whole() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    /** How far the camera hole reaches in, in the page's own pixels; and room for the keyboard, which a full screen does not give by itself. */
    private void room(WindowInsets i) {
        DisplayCutout c = i.getDisplayCutout();
        float d = getResources().getDisplayMetrics().density;
        edges = c == null ? "0,0,0,0" : Math.round(c.getSafeInsetTop() / d) + "," + Math.round(c.getSafeInsetRight() / d) + ","
                + Math.round(c.getSafeInsetBottom() / d) + "," + Math.round(c.getSafeInsetLeft() / d);
        if (Build.VERSION.SDK_INT >= 30) {
            Insets k = i.getInsets(WindowInsets.Type.ime());
            View p = (View) web.getParent();
            if (p != null && p.getPaddingBottom() != k.bottom) p.setPadding(0, 0, 0, k.bottom);
        }
        js("window.apEdges&&apEdges(" + edges + ")");
    }

    private void js(String s) { if (web != null) web.evaluateJavascript(s, null); }

    private void tell() {
        runOnUiThread(new Runnable() { @Override public void run() {
            js("window.apState&&apState(" + JSONObject.quote(Updater.state(MainActivity.this)) + ")");
        } });
    }

    @Override public void onWindowFocusChanged(boolean on) {
        super.onWindowFocusChanged(on);
        if (on) whole();
    }

    @Override protected void onStart() {
        super.onStart();
        visible = true;
        out = false;
        if (web == null) return;
        web.onResume();
        Updater.back(this);
        Updater.check(this, false);
    }

    @Override protected void onStop() {
        super.onStop();
        visible = false;
        if (web == null) return;
        web.onPause(); // the page sees that it is hidden, stops and saves
        if (!out) Updater.left(this);
    }

    @Override protected void onDestroy() {
        if (web != null) {
            Updater.watcher = null;
            near.close();
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    /** The page says what Back does (apBack in app.js). When it has nothing to close, the game goes to the background, as with the Home button. */
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("!!(window.apBack&&apBack())", new ValueCallback<String>() {
            @Override public void onReceiveValue(String r) { if (!"true".equals(r)) moveTaskToBack(true); }
        });
    }

    private void leave(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException ignored) {
        }
    }

    /** Serves the game's files, and lets nothing else into the window. */
    private class Files extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!"localhost".equals(u.getHost()) || u.getPort() != -1) return null;
            String f = Release.asset(u.getScheme(), u.getHost(), u.getPort(), u.getPath());
            if (f != null) try {
                String t = Release.type(f);
                return new WebResourceResponse(t, t.startsWith("image/") ? null : "utf-8", 200, "OK",
                        Collections.singletonMap("Cache-Control", "no-store"), getAssets().open(f));
            } catch (IOException ignored) {
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (r.getUrl().toString().startsWith(HOME)) return false;
            if ("https".equals(r.getUrl().getScheme())) leave(r.getUrl());
            return true;
        }

        @Override public void onPageFinished(WebView v, String url) {
            js("window.apEdges&&apEdges(" + edges + ")");
            tell();
        }

        /** Android took the page's memory away: start it anew instead of closing. The hero was saved a few seconds ago at most. */
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v == web) {
                web = null;
                Updater.watcher = null;
                near.close();
                v.destroy();
                recreate();
            }
            return true;
        }
    }

    private class Chooser extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (picked != null) picked.onReceiveValue(null);
            picked = cb;
            return ask(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PICK);
        }
    }

    private boolean ask(Intent i, int what) {
        try {
            out = true;
            startActivityForResult(i, what);
            return true;
        } catch (ActivityNotFoundException e) {
            out = false;
            if (what == PICK) picked = null;
            else wrote("none");
            return false;
        }
    }

    private void wrote(String how) {
        writing = null;
        js("window.apSaved&&apSaved(" + JSONObject.quote(how) + ")");
    }

    @Override protected void onActivityResult(int what, int code, Intent data) {
        Uri u = code == RESULT_OK && data != null ? data.getData() : null;
        if (what == PICK && picked != null) {
            picked.onReceiveValue(u == null ? null : new Uri[]{u});
            picked = null;
        }
        if (what == WRITE) {
            if (u == null || writing == null) {
                wrote("no");
                return;
            }
            try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
                if (o == null) throw new IOException("closed");
                o.write(writing.getBytes(StandardCharsets.UTF_8));
                wrote("yes");
            } catch (IOException | RuntimeException e) {
                wrote("failed");
            }
        }
    }

    /** All that the page may ask of the phone. tests/app_check.py checks that both sides use the same names. */
    private class Bridge {
        @JavascriptInterface public String state() { return Updater.state(MainActivity.this); }
        @JavascriptInterface public void check() { Updater.check(MainActivity.this, true); }
        @JavascriptInterface public void install() { Updater.install(MainActivity.this); }
        @JavascriptInterface public void auto(boolean on) { Updater.setAuto(getApplicationContext(), on); }
        @JavascriptInterface public void seen() { Updater.seen(MainActivity.this); }
        @JavascriptInterface public void write(final String name, final String text) {
            runOnUiThread(new Runnable() { @Override public void run() {
                writing = text;
                ask(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain").putExtra(Intent.EXTRA_TITLE, name), WRITE);
            } });
        }
    }
}
