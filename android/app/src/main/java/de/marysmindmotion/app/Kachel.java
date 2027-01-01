package de.marysmindmotion.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Je Kachel der App ein Widget, dazu "Alles auf einen Blick". Die Daten kommen aus derselben Ablage wie bei Widget. */
public class Kachel extends AppWidgetProvider {
    public static class Training extends Kachel { }
    public static class Meditation extends Kachel { }
    public static class Ernaehrung extends Kachel { }
    public static class Zykluszeit extends Kachel { }
    public static class Reflexion extends Kachel { }
    public static class Alles extends Kachel { }
    static final Class<?>[] ALLE = { Widget.class, Alles.class, Training.class, Meditation.class, Ernaehrung.class, Zykluszeit.class, Reflexion.class, Notizen.class };

    /** Ansicht in der App, Name, Zeichnung, Papiergrund */
    private static final Object[][] ART = {
        { "dienst", "Zeitplan", R.drawable.widget_m_zeit, 0 },
        { "training", "Training", R.drawable.widget_m_train, R.drawable.widget_h_train },
        { "meditation", "Meditation", R.drawable.widget_m_medi, R.drawable.widget_h_medi },
        { "ernaehrung", "Ernährung", R.drawable.widget_m_essen, R.drawable.widget_h_essen },
        { "zyklus", "Zykluszeit", R.drawable.widget_m_zyklus, R.drawable.widget_h_zyklus },
        { "reflexion", "Reflexion", R.drawable.widget_m_reflex, R.drawable.widget_h_reflex } };

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        String j = c.getSharedPreferences("widget", 0).getString("daten", null);
        for (int id : ids) m.updateAppWidget(id, bild(c, getClass(), j, LocalDateTime.now()));
    }
    static void alle(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        String j = c.getSharedPreferences("widget", 0).getString("daten", null);
        for (Class<?> k : ALLE) if (k != Widget.class && k != Notizen.class) for (int id : m.getAppWidgetIds(new ComponentName(c, k))) m.updateAppWidget(id, bild(c, k, j, LocalDateTime.now()));
    }
    /** Bittet den Startbildschirm, das Widget abzulegen. false = der Startbildschirm kann das nicht. */
    static boolean anheften(Context c, String name) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (Class<?> k : ALLE) if (k.getSimpleName().equals(name)) return m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(c, k), null, null);
        return false;
    }

    static RemoteViews bild(Context c, Class<?> k, String json, LocalDateTime jetzt) {
        if (k == Alles.class) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_alles);
            int[] reihe = { R.id.r1, R.id.r2, R.id.r3 };
            for (int r : reihe) v.removeAllViews(r);
            for (int i = 0; i < ART.length; i++) {
                RemoteViews f = new RemoteViews(c.getPackageName(), R.layout.widget_feld);
                f.setImageViewResource(R.id.bild, (int) ART[i][2]);
                f.setTextViewText(R.id.d0, (String) ART[i][1]);
                // Der Zyklustag steht nur im eigenen Widget, damit ihn hier niemand nebenbei liest
                f.setTextViewText(R.id.d1, i == 4 ? "Antippen und öffnen" : i == 5 ? "Tagebuch und Rückblick" : stand(i, json, jetzt)[0]);
                f.setOnClickPendingIntent(R.id.feld, Widget.oeffne(c, 10 + i, (String) ART[i][0]));
                v.addView(reihe[i / 2], f);
            }
            return v;
        }
        int i = k == Training.class ? 1 : k == Meditation.class ? 2 : k == Ernaehrung.class ? 3 : k == Zykluszeit.class ? 4 : 5;
        String[] s = stand(i, json, jetzt);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_kachel);
        v.setImageViewResource(R.id.grund, (int) ART[i][3]);
        v.setImageViewResource(R.id.bild, (int) ART[i][2]);
        v.setTextViewText(R.id.d0, (String) ART[i][1]);
        v.setTextViewText(R.id.d1, s[0]);
        v.setTextViewText(R.id.d2, s[1]);
        v.setViewVisibility(R.id.d2, s[1].isEmpty() ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.balken, s[2].isEmpty() ? View.GONE : View.VISIBLE);
        if (!s[2].isEmpty()) v.setProgressBar(R.id.balken, 100, Integer.parseInt(s[2]), false);
        v.setOnClickPendingIntent(android.R.id.background, Widget.oeffne(c, 10 + i, (String) ART[i][0]));
        return v;
    }

    /** Zwei Zeilen und der Balken in Prozent, leer = nicht zeigen */
    static String[] stand(int i, String json, LocalDateTime jetzt) {
        LocalDate T = jetzt.toLocalDate(), mo = T.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        NumberFormat z = NumberFormat.getIntegerInstance(Locale.GERMANY);
        if (json != null) try {
            JSONObject o = new JSONObject(json);
            if (i == 0) { String[] d = Widget.dienst(o, jetzt); return new String[] { d[2].isEmpty() ? "Kein Dienst geplant" : d[1] + ", " + d[2], "", "" }; }
            if (i == 1) {
                JSONObject w = o.getJSONObject("wo");
                int n = 0;
                for (int x = 0; x < w.getJSONArray("d").length(); x++) if (inWoche(w.getJSONArray("d").getString(x), mo)) n++;
                return new String[] { w.getString("l").isEmpty() ? "Als Nächstes: " + w.getString("n") : w.getString("l") + " läuft", n == 0 ? "Diese Woche noch keins" : n + "-mal diese Woche", "" };
            }
            if (i == 2) {
                JSONArray m = o.getJSONArray("med");
                double min = 0; boolean heute = false;
                for (int x = 0; x < m.length(); x++) { String d = m.getJSONArray(x).getString(0); if (inWoche(d, mo)) min += m.getJSONArray(x).getDouble(1); if (d.equals(T.toString())) heute = true; }
                return new String[] { min > 0 ? z.format(min) + " Min. diese Woche" : "Geführt zur Ruhe kommen", heute ? "Heute schon meditiert" : "", "" };
            }
            if (i == 3) {
                JSONObject e = o.getJSONObject("es");
                double ziel = e.getDouble("z"), k = e.getString("d").equals(T.toString()) ? e.getDouble("k") : 0;
                if (ziel <= 0) return new String[] { "Tagesziel festlegen", k > 0 ? "Heute " + z.format(k) + " kcal" : "", "" };
                return new String[] { k > ziel * 1.05 ? z.format(k - ziel) + " kcal drüber" : k >= ziel * .95 ? "Ziel erreicht" : "Noch " + z.format(ziel - k) + " kcal", z.format(k) + " von " + z.format(ziel), "" + (int) Math.min(100, Math.round(k * 100 / ziel)) };
            }
            if (i == 4) {
                JSONArray y = o.getJSONArray("zy");
                if (y.length() < 2) return new String[] { "Noch nichts eingetragen", "", "" };
                LocalDate s = LocalDate.parse(y.getString(0));
                long n = ChronoUnit.DAYS.between(s, T) + 1;
                return new String[] { y.getString(1).equals(T.toString()) ? "Periode: Tag " + n : n <= 60 ? "Zyklustag " + n : "Antippen und eintragen", "", "" };
            }
            String sp = o.getJSONObject("sp").optString(mo.toString());
            return new String[] { sp.isEmpty() ? "Wie war deine Woche?" : sp, "", "" };
        } catch (JSONException | RuntimeException ignored) { }
        return new String[] { i == 4 ? "Antippen und öffnen" : "App einmal öffnen", "", "" };
    }
    private static boolean inWoche(String d, LocalDate mo) { LocalDate x = LocalDate.parse(d); return !x.isBefore(mo) && x.isBefore(mo.plusDays(7)); }
}
