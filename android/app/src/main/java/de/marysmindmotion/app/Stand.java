package de.marysmindmotion.app;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Set;
import org.json.JSONObject;

/** Hält die App aktuell: lädt geänderte Dateien von der Webseite und zeigt sie ab dem nächsten Start.
    stand.json nennt zu jeder Datei die Prüfsumme. Umgeschaltet wird erst, wenn alles vollständig und geprüft ist. */
class Stand {
    private static final int MAX = 30_000_000;
    private final File ordner;
    private final JSONObject fest;
    private JSONObject neu;

    Stand(File ordner, InputStream mitgeliefert) {
        this.ordner = ordner;
        ordner.mkdirs();
        JSONObject f = null;
        try (InputStream i = mitgeliefert) { f = new JSONObject(new String(alles(i, MAX), "UTF-8")); } catch (Exception ignored) { }
        fest = f;
        File s = new File(ordner, "stand.json");
        if (fest == null || !s.exists()) return;
        try (InputStream i = new FileInputStream(s)) {
            JSONObject n = new JSONObject(new String(alles(i, MAX), "UTF-8"));
            if (n.getInt("n") > fest.getInt("n") && fehlt(n).isEmpty()) neu = n;
        } catch (Exception ignored) { }
        Set<String> da = new HashSet<>();
        da.add("stand.json");
        if (neu != null) for (Iterator<String> k = neu.optJSONObject("f").keys(); k.hasNext(); ) da.add(neu.optJSONObject("f").optString(k.next()));
        File[] l = ordner.listFiles();
        if (l != null) for (File x : l) if (!da.contains(x.getName())) x.delete();
        if (neu == null) s.delete();
    }

    /** Neuere Fassung der Datei oder null, dann gilt die mitgelieferte. */
    InputStream oeffne(String pfad) throws IOException {
        if (neu == null) return null;
        String h = neu.optJSONObject("f").optString(pfad);
        return h.isEmpty() || h.equals(fest.optJSONObject("f").optString(pfad)) ? null : new FileInputStream(new File(ordner, h));
    }

    /** Läuft im Hintergrund. true = neue Fassung liegt bereit. */
    boolean hole(String basis) {
        if (fest == null) return false;
        try {
            JSONObject n = new JSONObject(new String(lade(basis + "stand.json"), "UTF-8"));
            if (n.getInt("n") <= (neu == null ? fest : neu).getInt("n")) return false;
            for (String p : fehlt(n)) {
                if (!p.matches("[A-Za-z0-9_./-]+") || p.contains("..")) return false;
                String h = n.getJSONObject("f").getString(p);
                byte[] b = lade(basis + p);
                if (!h.equals(summe(b))) return false;
                schreibe(new File(ordner, h), b);
            }
            schreibe(new File(ordner, "stand.json"), n.toString().getBytes("UTF-8"));
            return true;
        } catch (Exception e) { return false; }
    }

    private Set<String> fehlt(JSONObject n) throws Exception {
        Set<String> r = new HashSet<>();
        JSONObject f = n.getJSONObject("f"), g = fest.getJSONObject("f");
        for (Iterator<String> k = f.keys(); k.hasNext(); ) {
            String p = k.next(), h = f.getString(p);
            if (!h.matches("[0-9a-f]{64}")) throw new IOException("Prüfsumme");
            if (!h.equals(g.optString(p)) && !new File(ordner, h).exists()) r.add(p);
        }
        return r;
    }
    private static void schreibe(File ziel, byte[] b) throws IOException {
        File t = new File(ziel.getPath() + ".tmp");
        try (FileOutputStream o = new FileOutputStream(t)) { o.write(b); o.getFD().sync(); }
        if (!t.renameTo(ziel)) throw new IOException("Umbenennen");
    }
    private static byte[] lade(String u) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(20000); c.setInstanceFollowRedirects(false); c.setUseCaches(false);
        try { if (c.getResponseCode() != 200) throw new IOException("Antwort"); try (InputStream i = c.getInputStream()) { return alles(i, MAX); } }
        finally { c.disconnect(); }
    }
    static byte[] alles(InputStream i, int max) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        for (int n; (n = i.read(b)) > 0; ) { o.write(b, 0, n); if (o.size() > max) throw new IOException("Zu groß"); }
        return o.toByteArray();
    }
    static String summe(byte[] b) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
        return s.toString();
    }
}
