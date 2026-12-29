package app.driftward;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/** What is published, and the careful copying of it. No Android in here, so it is tested on any computer. */
final class Release {
    static final String BASE = "https://github.com/huanglee26/Driftward/releases/latest/download/";
    static final String LIST = "latest.json";
    static final long MAX = 200L << 20;

    final String version, apk, sha256, notes;
    final long code, size;

    private Release(String version, long code, String apk, long size, String sha256, String notes) {
        this.version = version; this.code = code; this.apk = apk; this.size = size; this.sha256 = sha256; this.notes = notes;
    }

    /** null unless every part is as it should be, it is newer than what is installed, and this phone can run it. */
    static Release of(String version, long code, String apk, long size, String sha256, String notes, int minSdk, long installed, int sdk) {
        if (version == null || !version.matches("[0-9]+(\\.[0-9]+){1,3}")) return null;
        if (apk == null || !apk.matches("Driftward-[0-9.]+\\.apk")) return null;
        if (sha256 == null || !sha256.matches("[0-9a-f]{64}")) return null;
        if (size <= 0 || size > MAX || code <= installed || minSdk > sdk) return null;
        return new Release(version, code, apk, size, sha256, notes == null ? "" : notes);
    }

    interface Progress { void at(int percent); }

    /** Copies exactly size bytes and checks them. Anything short, long or changed is an error. out may be null: only checks. */
    static void copy(InputStream in, OutputStream out, long size, String sha256, Progress p) throws IOException {
        MessageDigest d;
        try {
            d = MessageDigest.getInstance("SHA-256");
        } catch (NoSuchAlgorithmException e) {
            throw new IOException(e);
        }
        byte[] b = new byte[32768];
        long n = 0;
        int last = -1;
        for (int r; (r = in.read(b)) >= 0; ) {
            n += r;
            if (n > size) throw new IOException("too long");
            d.update(b, 0, r);
            if (out != null) out.write(b, 0, r);
            int now = (int) (n * 100 / size);
            if (p != null && now != last) p.at(last = now);
        }
        if (n != size) throw new IOException("cut short");
        StringBuilder s = new StringBuilder();
        for (byte x : d.digest()) s.append(Character.forDigit((x >> 4) & 15, 16)).append(Character.forDigit(x & 15, 16));
        if (!s.toString().equals(sha256)) throw new IOException("damaged");
    }

    /** The file of the game behind an address of the page, or null. */
    static String asset(String scheme, String host, int port, String path) {
        if (!"http".equals(scheme) || !"localhost".equals(host) || port != -1 || path == null) return null;
        String f = path.equals("/") || path.isEmpty() ? "index.html" : path.substring(1);
        return f.matches("[A-Za-z0-9_-]+(\\.[A-Za-z0-9_-]+)*") ? f : null;
    }

    static String type(String file) {
        String e = file.substring(file.lastIndexOf('.') + 1);
        switch (e) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "png": return "image/png";
            case "webmanifest": return "application/manifest+json";
            case "txt": return "text/plain";
            default: return "application/octet-stream";
        }
    }
}
