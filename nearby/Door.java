package app.driftward;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * The door of a world that one phone hosts for friends on the same Wi-Fi or on its own hotspot. Plain Java, nothing of Android in it, so it can be
 * tested on a computer (tests/nearby.py). It knows no rules: it carries messages between the friends and the page of the host, where the world runs
 * (game/world.js, game/host.js), and it hands the game's files to a friend who only has a browser.
 *
 *   /play        a friend. What he says goes to the host as  7|text
 *   /host?word   the page of the host, from this phone only, with a word that nobody else knows. It says  7|text  (to friend 7),  -7  (send him
 *                away) and  .  (still here, once a second). It hears  +7  (somebody is at the door),  7|text  and  -7  (he has gone).
 *   /name.ext    a file of the game
 *
 * When the page of the host falls silent (he looks at a message), friends are told that the world rests; after REST milliseconds they are let go.
 */
public final class Door {
    /** Where the files of the game come from: an asset folder in the app, a folder on disk in the test. */
    public interface Files { InputStream open(String name) throws IOException; }

    static final int LIMIT = 65536, QUEUE = 600;
    /** Lines beyond the friends who fit in, for those who still wait at the door; lines and friends from one device, so that none fills the door alone. */
    static final int WAIT = 9, LINES = 16, SAME = 3;
    /** Milliseconds: silence of the host until the world rests, rest until friends are let go, silence of a friend until he counts as gone. */
    public int quiet = 3000, rest = 30000, lost = 20000, ping = 5000;

    private final Files files;
    private final String word;
    private final int max;
    private final Map<Integer, Line> guests = new ConcurrentHashMap<>();
    private final AtomicInteger next = new AtomicInteger(1);
    private final Semaphore seats = new Semaphore(48);
    private final Map<InetAddress, Integer> from = new HashMap<>();
    private volatile ServerSocket door;
    private volatile Line host;
    private volatile long heard;
    private volatile boolean resting;

    /** word: letters and digits only, new for every world. max: friends, without the host. */
    public Door(Files files, String word, int max) { this.files = files; this.word = word; this.max = max; }

    /** Opens the first free port from the given one on and says which it is. */
    public synchronized int start(int port) throws IOException {
        if (door != null) return door.getLocalPort();
        IOException why = null;
        for (int i = 0; i < 10 && door == null; i++) {
            ServerSocket s = new ServerSocket();
            try { s.setReuseAddress(true); s.bind(new InetSocketAddress(port + i)); door = s; }
            catch (IOException e) { why = e; s.close(); }
        }
        if (door == null) throw why;
        final ServerSocket s = door;
        run("door", () -> {
            while (!s.isClosed()) {
                final Socket c;
                try { c = s.accept(); } catch (IOException e) { if (s.isClosed()) return; pause(50); continue; }
                if (!seats.tryAcquire()) { shut(c); continue; }
                final InetAddress a = c.getInetAddress();
                if (!enter(a)) { shut(c); seats.release(); continue; }
                run("door-line", () -> { try { greet(c); } catch (IOException | RuntimeException e) { /* he hung up */ } finally { shut(c); leave(a); seats.release(); } });
            }
        });
        run("door-clock", () -> { while (!s.isClosed()) { pause(250); clock(); } });
        return s.getLocalPort();
    }

    public synchronized void stop() {
        ServerSocket s = door;
        door = null;
        if (s != null) try { s.close(); } catch (IOException e) { /* closed is closed */ }
        letGo("The world is closed.");
        Line h = host;
        host = null;
        if (h != null) h.end();
    }

    private boolean enter(InetAddress a) {
        if (a == null || a.isLoopbackAddress()) return true;
        synchronized (from) { Integer n = from.get(a); if (n != null && n >= LINES) return false; from.put(a, n == null ? 1 : n + 1); return true; }
    }
    private void leave(InetAddress a) {
        if (a == null || a.isLoopbackAddress()) return;
        synchronized (from) { Integer n = from.get(a); if (n == null || n <= 1) from.remove(a); else from.put(a, n - 1); }
    }
    /** Friends, and those who wait, from the same device. */
    private int same(InetAddress a) {
        int n = 0;
        if (a != null && !a.isLoopbackAddress()) for (Line g : guests.values()) if (a.equals(g.socket.getInetAddress())) n++;
        return n;
    }

    public boolean open() { return door != null; }
    public int friends() { return guests.size(); }

    /* ---------- time ---------- */
    private void clock() {
        long now = now();
        for (Line g : guests.values()) {
            if (now - g.heard > lost) { g.end(); shut(g.socket); }
            else if (now - g.pinged > ping) { g.pinged = now; g.put(9, new byte[0]); }
        }
        if (host == null || guests.isEmpty()) { resting = false; return; }
        long still = now - heard;
        if (still > quiet && !resting) { resting = true; tell("{\"k\":\"rest\",\"on\":1}"); }
        if (still <= quiet && resting) { resting = false; tell("{\"k\":\"rest\",\"on\":0}"); }
        if (still > quiet + rest) letGo("The host has left the game. You go on alone.");
    }
    private void tell(String t) { for (Line g : guests.values()) g.say(t); }
    private void letGo(String why) { for (Line g : guests.values()) { g.say("{\"k\":\"no\",\"t\":\"" + why + "\"}"); g.end(); } }

    /* ---------- somebody knocks ---------- */
    private void greet(Socket c) throws IOException {
        c.setTcpNoDelay(true);
        c.setSoTimeout(10000);
        InputStream in = new java.io.BufferedInputStream(c.getInputStream(), 16384);
        ByteArrayOutputStream head = new ByteArrayOutputStream();
        for (int b, end = 0; end < 4; ) {
            if ((b = in.read()) < 0 || head.size() > 16384) return;
            head.write(b);
            end = b == (end % 2 == 0 ? '\r' : '\n') ? end + 1 : b == '\r' ? 1 : 0;
        }
        String[] lines = head.toString("ISO-8859-1").split("\r\n");
        String[] ask = lines[0].split(" ");
        if (ask.length < 2) return;
        Map<String, String> h = new HashMap<>();
        for (int i = 1; i < lines.length; i++) { int k = lines[i].indexOf(':'); if (k > 0) h.put(lines[i].substring(0, k).trim().toLowerCase(java.util.Locale.ROOT), lines[i].substring(k + 1).trim()); }
        String path = ask[1], query = "";
        int q = path.indexOf('?');
        if (q >= 0) { query = path.substring(q + 1); path = path.substring(0, q); }
        String key = h.get("sec-websocket-key");
        OutputStream out = c.getOutputStream();
        if (key == null) { file(ask[0], path, out); return; }
        boolean mine = path.equals("/host") && c.getInetAddress().isLoopbackAddress() && query.equals(word);
        if (!mine && !path.equals("/play")) { answer(out, "404 Not Found", null, null); return; }
        out.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accept(key) + "\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1));
        out.flush();
        c.setSoTimeout(0);
        Line l = new Line(c, in, out);
        if (mine) host(l); else guest(l);
    }

    private void host(Line l) throws IOException {
        synchronized (this) { if (host != null || door == null) { l.end(); l.drain(); return; } heard = now(); host = l; }
        for (Integer id : guests.keySet()) l.say("+" + id);
        try {
            for (String t; (t = l.read()) != null; ) {
                heard = now();
                if (t.equals(".")) continue;
                if (t.startsWith("-")) { Line g = guests.get(number(t.substring(1))); if (g != null) g.end(); continue; }
                int k = t.indexOf('|');
                Line g = k > 0 ? guests.get(number(t.substring(0, k))) : null;
                if (g != null) g.say(t.substring(k + 1));
            }
        } finally { host = null; letGo("The world is closed."); l.end(); l.drain(); }
    }

    private void guest(Line l) throws IOException {
        int id;
        synchronized (this) {
            if (host == null || guests.size() >= max + WAIT || same(l.socket.getInetAddress()) >= SAME) { l.say("{\"k\":\"no\",\"t\":\"" + (host == null ? "Nobody is hosting here right now." : "This world is full.") + "\"}"); l.end(); l.drain(); return; }
            id = next.getAndIncrement();
            guests.put(id, l);
        }
        say("+" + id);
        /* while the world rests nobody needs his steps, but his first word, his name, must not be lost */
        try { boolean first = true; for (String t; (t = l.read()) != null; first = false) if (first || !resting) say(id + "|" + t); }
        finally { guests.remove(id); say("-" + id); l.end(); l.drain(); }
    }
    private void say(String t) { Line h = host; if (h != null) h.say(t); }

    /* ---------- the files of the game ---------- */
    private static final String[][] KIND = {{"html", "text/html; charset=utf-8"}, {"js", "text/javascript; charset=utf-8"}, {"css", "text/css; charset=utf-8"}, {"webmanifest", "application/manifest+json"}, {"png", "image/png"}, {"ogg", "audio/ogg"}, {"woff2", "font/woff2"}, {"json", "application/json"}};
    private void file(String how, String path, OutputStream out) throws IOException {
        String name = path.equals("/") ? "index.html" : path.substring(1), kind = null;
        for (String[] k : KIND) if (name.endsWith("." + k[0])) kind = k[1];
        if (!how.equals("GET") || kind == null || !name.matches("[A-Za-z0-9_-][A-Za-z0-9._-]*")) { answer(out, "404 Not Found", null, null); return; }
        InputStream in;
        try { in = files.open(name); } catch (IOException e) { in = null; }
        if (in == null) { answer(out, "404 Not Found", null, null); return; }
        try { answer(out, "200 OK", kind, in); } finally { in.close(); }
    }
    private static void answer(OutputStream out, String code, String kind, InputStream in) throws IOException {
        out.write(("HTTP/1.1 " + code + "\r\nConnection: close\r\nCache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\n" + (kind == null ? "Content-Length: 0\r\n" : "Content-Type: " + kind + "\r\n") + "\r\n").getBytes(StandardCharsets.ISO_8859_1));
        if (in != null) { byte[] b = new byte[32768]; for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n); }
        out.flush();
    }

    /* ---------- one line: a WebSocket, as little of it as is needed ---------- */
    private static final byte[] END = new byte[0];
    private final class Line {
        final Socket socket; final InputStream in; final OutputStream out;
        final LinkedBlockingQueue<byte[]> queue = new LinkedBlockingQueue<>(QUEUE);
        volatile long heard = now(), pinged = now();
        volatile boolean over;
        private final Thread writer;

        Line(Socket s, InputStream in, OutputStream out) {
            socket = s; this.in = in; this.out = out;
            /* each line has a writer of its own: a friend with a bad connection holds nobody up */
            writer = run("door-writer", () -> {
                try {
                    for (;;) {
                        byte[] b = queue.poll(1, TimeUnit.SECONDS);
                        if (b == null) { if (over) break; continue; }
                        if (b == END) break;
                        this.out.write(b);
                        if (queue.isEmpty()) this.out.flush();
                    }
                    this.out.write(new byte[]{(byte) 136, 0});
                    this.out.flush();
                    socket.shutdownOutput();
                    pause(200);
                } catch (IOException | InterruptedException e) { /* he hung up */ }
                shut(socket);
            });
        }
        void say(String t) { put(1, t.getBytes(StandardCharsets.UTF_8)); }
        void put(int op, byte[] b) {
            if (over) return;
            int n = b.length, h = n < 126 ? 2 : n < 65536 ? 4 : 10;
            byte[] f = new byte[h + n];
            f[0] = (byte) (128 | op);
            if (h == 2) f[1] = (byte) n; else if (h == 4) { f[1] = 126; f[2] = (byte) (n >> 8); f[3] = (byte) n; } else { f[1] = 127; for (int i = 0; i < 4; i++) f[9 - i] = (byte) (n >>> 8 * i); }
            System.arraycopy(b, 0, f, h, n);
            if (!queue.offer(f)) { over = true; shut(socket); }          // he is far behind: he comes in anew
        }
        /** Says what is still to be said, then hangs up. */
        void end() { if (over) return; if (!queue.offer(END)) shut(socket); over = true; }
        void drain() { try { writer.join(3000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }

        /** The next message, or null when it is over. */
        String read() {
            ByteArrayOutputStream all = null;
            try {
                for (;;) {
                    int a = in.read(), b = in.read();
                    if (b < 0) return null;
                    int op = a & 15, n = b & 127;
                    if (n == 126) n = in.read() << 8 | in.read(); else if (n == 127) return null;
                    if ((b & 128) == 0 || n < 0 || n > LIMIT) return null;
                    byte[] m = bytes(4), d = bytes(n);
                    if (m == null || d == null) return null;
                    for (int i = 0; i < n; i++) d[i] ^= m[i & 3];
                    heard = now();
                    if (op == 8) return null;
                    if (op == 9) { put(10, d); continue; }
                    if (op == 10) continue;
                    if (all == null && (a & 128) != 0) return new String(d, StandardCharsets.UTF_8);
                    if (all == null) all = new ByteArrayOutputStream();
                    all.write(d, 0, n);
                    if (all.size() > LIMIT) return null;
                    if ((a & 128) != 0) return all.toString("UTF-8");
                }
            } catch (IOException e) { return null; }
        }
        private byte[] bytes(int n) throws IOException { byte[] b = new byte[n]; for (int o = 0, k; o < n; o += k) if ((k = in.read(b, o, n - o)) < 0) return null; return b; }
    }

    /* ---------- small things ---------- */
    static String accept(String key) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-1").digest((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes(StandardCharsets.ISO_8859_1));
            String abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
            StringBuilder s = new StringBuilder();
            for (int i = 0; i < d.length; i += 3) {
                int v = (d[i] & 255) << 16 | (i + 1 < d.length ? (d[i + 1] & 255) << 8 : 0) | (i + 2 < d.length ? d[i + 2] & 255 : 0);
                s.append(abc.charAt(v >> 18)).append(abc.charAt(v >> 12 & 63)).append(i + 1 < d.length ? abc.charAt(v >> 6 & 63) : '=').append(i + 2 < d.length ? abc.charAt(v & 63) : '=');
            }
            return s.toString();
        } catch (java.security.NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    private static int number(String t) { try { return Integer.parseInt(t); } catch (NumberFormatException e) { return -1; } }
    private static long now() { return System.nanoTime() / 1000000L; }
    private static void pause(long ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }
    private static void shut(Socket s) { try { s.close(); } catch (IOException e) { /* closed is closed */ } }
    private static Thread run(String name, Runnable r) { Thread t = new Thread(r, name); t.setDaemon(true); t.start(); return t; }
}
