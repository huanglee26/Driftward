import app.driftward.Door;
import java.io.*;
/** The door without a phone round it, for tests/nearby.py. Each line on stdin: open, or shut. Answers with the port, or shut. */
public class DoorMain {
    public static void main(String[] a) throws Exception {
        final File root = new File(a[0]);
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        Door d = null;
        for (String l; (l = in.readLine()) != null; ) {
            if (l.equals("open")) { d = new Door(n -> new FileInputStream(new File(root, n)), a[2], 7); d.quiet = 1200; d.rest = 5000; System.out.println(d.start(Integer.parseInt(a[1]))); }
            else if (l.equals("shut")) { if (d != null) d.stop(); System.out.println("shut"); }
            else if (l.equals("friends")) System.out.println(d.friends());
        }
        if (d != null) d.stop();
    }
}
