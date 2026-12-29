package app.driftward;

import com.sun.net.httpserver.HttpServer;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Random;

/** Run: javac -d /tmp/rt android/app/src/main/java/app/driftward/Release.java android/test/ReleaseTest.java && java -cp /tmp/rt app.driftward.ReleaseTest */
public class ReleaseTest {
    static int bad;
    static void ok(String n, boolean v) { System.out.println((v ? "PASS " : "FAIL ") + n); if (!v) bad++; }
    static final String S = new String(new char[64]).replace('\0', 'a');
    static Release r(String v, long code, String apk, long size, String sha, int min) { return Release.of(v, code, apk, size, sha, "x", min, 5, 30); }

    static String copy(InputStream in, byte[] want, long size, String sha) {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        try { Release.copy(in, o, size, sha, null); } catch (IOException e) { return e.getMessage(); }
        return Arrays.equals(o.toByteArray(), want) ? "same" : "other";
    }

    public static void main(String[] a) throws Exception {
        String apk = "Driftward-0.2.0.apk";
        ok("a newer version is taken", r("0.2.0", 6, apk, 9, S, 28) != null);
        ok("the same and older ones are not", r("0.2.0", 5, apk, 9, S, 28) == null && r("0.2.0", 4, apk, 9, S, 28) == null);
        ok("nor one this phone cannot run", r("0.2.0", 6, apk, 9, S, 31) == null);
        ok("nor broken ones", r(null, 6, apk, 9, S, 0) == null && r("new", 6, apk, 9, S, 0) == null && r("0.2.0", 6, "../x.apk", 9, S, 0) == null && r("0.2.0", 6, "https://evil/Driftward-1.apk", 9, S, 0) == null
                && r("0.2.0", 6, apk, 0, S, 0) == null && r("0.2.0", 6, apk, Release.MAX + 1, S, 0) == null && r("0.2.0", 6, apk, 9, "abc", 0) == null && r("0.2.0", 6, apk, 9, null, 0) == null);

        final byte[] f = new byte[3_000_000];
        new Random(1).nextBytes(f);
        StringBuilder h = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(f)) h.append(String.format("%02x", x));
        String sha = h.toString();
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        s.createContext("/whole", e -> { e.sendResponseHeaders(200, f.length); e.getResponseBody().write(f); e.close(); });
        s.createContext("/cut", e -> { e.sendResponseHeaders(200, 0); e.getResponseBody().write(f, 0, 2_000_000); e.close(); });
        s.start();
        String at = "http://127.0.0.1:" + s.getAddress().getPort();
        ok("a whole download arrives as it was", copy(new URL(at + "/whole").openStream(), f, f.length, sha).equals("same"));
        ok("one that was cut short is refused", copy(new URL(at + "/cut").openStream(), f, f.length, sha).equals("cut short"));
        s.stop(0);
        byte[] g = f.clone();
        g[1_234_567] ^= 1;
        ok("one changed bit is refused", copy(new ByteArrayInputStream(g), f, f.length, sha).equals("damaged"));
        ok("too much is refused", copy(new ByteArrayInputStream(f), f, f.length - 1, sha).equals("too long"));
        final int[] p = {-1, 0};
        Release.copy(new ByteArrayInputStream(f), null, f.length, sha, x -> { if (x < p[0]) p[1]++; p[0] = x; });
        ok("progress only goes up, to 100", p[0] == 100 && p[1] == 0);

        ok("the page and its files are served", "index.html".equals(Release.asset("http", "localhost", -1, "/")) && "ux.css".equals(Release.asset("http", "localhost", -1, "/ux.css")));
        ok("nothing else is", Release.asset("http", "localhost", 8080, "/ux.css") == null && Release.asset("http", "example.com", -1, "/ux.css") == null && Release.asset("http", "localhost", -1, "/../x") == null
                && Release.asset("http", "localhost", -1, "/a/b.js") == null && Release.asset("https", "localhost", -1, "/ux.css") == null);
        ok("scripts and styles have their types", Release.type("a.js").equals("text/javascript") && Release.type("a.css").equals("text/css") && Release.type("driftward.webmanifest").equals("application/manifest+json"));
        System.out.println(bad == 0 ? "All good" : "FAILED");
        System.exit(bad == 0 ? 0 : 1);
    }
}
