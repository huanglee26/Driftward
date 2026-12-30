package app.driftward;

import android.content.Context;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.net.wifi.WifiManager;
import android.webkit.JavascriptInterface;
import java.io.IOException;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.security.SecureRandom;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * What the game may ask the phone for when friends play together: open the door (Door.java), let the world be found, and look for worlds nearby.
 * The page knows it as window.DriftNear (game/host.js says what each answer looks like):
 *     web.addJavascriptInterface(near = new Near(this, name -> getAssets().open("game/" + name)), "DriftNear");
 * and near.close() when the activity is destroyed. Only the game's own page may ever be shown in that WebView.
 */
public final class Near {
    static final String KIND = "_driftward._tcp.";
    static final int PORT = 8787, FRIENDS = 7;

    private final NsdManager nsd;
    private final WifiManager wifi;
    private final Door.Files files;
    private final Map<String, JSONObject> found = new LinkedHashMap<>();
    private final ArrayDeque<NsdServiceInfo> toAsk = new ArrayDeque<>();
    private Door door;
    private NsdManager.RegistrationListener told;
    private NsdManager.DiscoveryListener looking;
    private WifiManager.WifiLock awake;
    private WifiManager.MulticastLock ears;
    private String mine = "";
    private boolean asking;

    public Near(Context c, Door.Files files) {
        Context app = c.getApplicationContext();
        nsd = (NsdManager) app.getSystemService(Context.NSD_SERVICE);
        wifi = (WifiManager) app.getSystemService(Context.WIFI_SERVICE);
        this.files = files;
    }

    /* ---------- hosting ---------- */
    @JavascriptInterface
    public synchronized String open(String name) {
        shut();
        List<String> at = addresses();
        if (at.isEmpty()) return no("You need Wi-Fi or your own hotspot for that. Switch one of them on first.");
        String word = word();
        Door d = new Door(files, word, FRIENDS);
        int port;
        try { port = d.start(PORT); } catch (IOException e) { return no("The door could not be opened. Close other apps that share things over Wi-Fi, then try again."); }
        door = d;
        if (wifi != null) { awake = wifi.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "driftward:host"); awake.setReferenceCounted(false); awake.acquire(); }
        tell(name, port);
        try { return new JSONObject().put("port", port).put("word", word).put("at", new JSONArray(at)).toString(); } catch (JSONException e) { return no("Something went wrong."); }
    }

    @JavascriptInterface
    public synchronized void shut() {
        if (told != null) { try { nsd.unregisterService(told); } catch (IllegalArgumentException e) { /* it was never told */ } told = null; mine = ""; }
        if (door != null) { final Door d = door; door = null; new Thread(d::stop, "door-stop").start(); }
        if (awake != null) { if (awake.isHeld()) awake.release(); awake = null; }
    }

    /** Lets the phones around know. Without it (some hotspots block it) the address and the QR code still work. */
    private void tell(String name, int port) {
        if (nsd == null) return;
        NsdServiceInfo i = new NsdServiceInfo();
        i.setServiceName(name.length() > 40 ? name.substring(0, 40) : name);
        i.setServiceType(KIND);
        i.setPort(port);
        told = new NsdManager.RegistrationListener() {
            @Override public void onServiceRegistered(NsdServiceInfo s) { synchronized (Near.this) { if (told == this) mine = s.getServiceName(); } }
            @Override public void onRegistrationFailed(NsdServiceInfo s, int e) { synchronized (Near.this) { if (told == this) told = null; } }
            @Override public void onServiceUnregistered(NsdServiceInfo s) { }
            @Override public void onUnregistrationFailed(NsdServiceInfo s, int e) { }
        };
        try { nsd.registerService(i, NsdManager.PROTOCOL_DNS_SD, told); } catch (RuntimeException e) { told = null; }
    }

    /* ---------- looking ---------- */
    @JavascriptInterface
    public synchronized void look(boolean on) {
        if (looking != null) { try { nsd.stopServiceDiscovery(looking); } catch (IllegalArgumentException e) { /* it had not begun */ } looking = null; }
        if (ears != null) { if (ears.isHeld()) ears.release(); ears = null; }
        found.clear();
        toAsk.clear();
        if (!on || nsd == null) return;
        if (wifi != null) { ears = wifi.createMulticastLock("driftward:look"); ears.setReferenceCounted(false); ears.acquire(); }
        looking = new NsdManager.DiscoveryListener() {
            @Override public void onServiceFound(NsdServiceInfo s) { synchronized (Near.this) { if (looking == this && !s.getServiceName().equals(mine)) { toAsk.add(s); ask(); } } }
            @Override public void onServiceLost(NsdServiceInfo s) { synchronized (Near.this) { if (looking == this) found.remove(s.getServiceName()); } }
            @Override public void onStartDiscoveryFailed(String k, int e) { synchronized (Near.this) { if (looking == this) looking = null; } }
            @Override public void onStopDiscoveryFailed(String k, int e) { }
            @Override public void onDiscoveryStarted(String k) { }
            @Override public void onDiscoveryStopped(String k) { }
        };
        try { nsd.discoverServices(KIND, NsdManager.PROTOCOL_DNS_SD, looking); } catch (RuntimeException e) { looking = null; }
    }

    /** Older Androids answer only one question at a time. */
    @SuppressWarnings("deprecation")
    private void ask() {
        if (asking || toAsk.isEmpty()) return;
        asking = true;
        try {
            nsd.resolveService(toAsk.poll(), new NsdManager.ResolveListener() {
                @Override public void onServiceResolved(NsdServiceInfo s) {
                    synchronized (Near.this) {
                        InetAddress a = s.getHost();
                        if (looking != null && a instanceof Inet4Address) try { found.put(s.getServiceName(), new JSONObject().put("name", s.getServiceName()).put("at", a.getHostAddress() + ":" + s.getPort())); } catch (JSONException e) { /* left out */ }
                        asking = false;
                        ask();
                    }
                }
                @Override public void onResolveFailed(NsdServiceInfo s, int e) { synchronized (Near.this) { asking = false; ask(); } }
            });
        } catch (RuntimeException e) { asking = false; }
    }

    @JavascriptInterface
    public synchronized String found() { return new JSONArray(found.values()).toString(); }

    /** When the activity goes for good. */
    public synchronized void close() { look(false); shut(); }

    /* ---------- small things ---------- */
    /** The addresses on Wi-Fi and on the phone's own hotspot, never those of mobile data. */
    static List<String> addresses() {
        List<String> first = new ArrayList<>(), rest = new ArrayList<>();
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                String k = n.getName().toLowerCase(Locale.ROOT);
                if (!n.isUp() || n.isLoopback() || n.isPointToPoint() || k.matches("(rmnet|ccmni|pdp|tun|ppp|clat|v4-|dummy).*")) continue;
                for (InetAddress a : Collections.list(n.getInetAddresses())) if (a instanceof Inet4Address && a.isSiteLocalAddress()) (k.matches("(wlan|ap|swlan|softap).*") ? first : rest).add(a.getHostAddress());
            }
        } catch (IOException | NullPointerException e) { /* no network at all */ }
        first.addAll(rest);
        return first;
    }
    private static String word() { SecureRandom r = new SecureRandom(); StringBuilder s = new StringBuilder(); for (int i = 0; i < 32; i++) s.append("abcdefghijklmnopqrstuvwxyz0123456789".charAt(r.nextInt(36))); return s.toString(); }
    private static String no(String why) { try { return new JSONObject().put("error", why).toString(); } catch (JSONException e) { return "{\"error\":\"\"}"; } }
}
