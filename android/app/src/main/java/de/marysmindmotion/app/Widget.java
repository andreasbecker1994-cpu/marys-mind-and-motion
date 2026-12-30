package de.marysmindmotion.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Widget "Mein Tag": nächster Dienst und Aufgaben von heute. Die App legt die Daten über merke() ab. */
public class Widget extends AppWidgetProvider {
    static final String ZIEL = "ziel";
    private static final int[] ZEILEN = { R.id.a1, R.id.a2, R.id.a3, R.id.a4, R.id.a5, R.id.a6 };

    static void merke(Context c, String json) {
        c.getSharedPreferences("widget", 0).edit().putString("daten", json).apply();
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, Widget.class))) zeige(c, m, id);
        Kachel.alle(c);
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) zeige(c, m, id); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { zeige(c, m, id); }

    private static void zeige(Context c, AppWidgetManager m, int id) {
        // Im Hochformat zählt die größte Höhe
        int h = m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        m.updateAppWidget(id, bild(c, c.getSharedPreferences("widget", 0).getString("daten", null), LocalDateTime.now(), h));
    }

    static RemoteViews bild(Context c, String json, LocalDateTime jetzt, int hoehe) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        LocalDate heute = jetzt.toLocalDate();
        String d0 = "Nächster Dienst", d1 = "Noch keiner", d2 = "";
        List<String> auf = new ArrayList<>();
        if (json == null) { d0 = "Mein Tag"; d1 = "App öffnen"; d2 = "um zu starten"; }
        else try {
            JSONObject o = new JSONObject(json);
            JSONArray t = o.getJSONArray("t");
            String[] d = dienst(o, jetzt);
            d0 = d[0]; d1 = d[1]; d2 = d[2];
            for (int i = 0; i < t.length(); i++) {
                JSONArray x = t.getJSONArray(i);
                if (x.getString(0).equals(heute.toString())) auf.add((x.getString(1).isEmpty() ? "" : x.getString(1) + "  ") + x.getString(2));
            }
        } catch (JSONException | RuntimeException e) { d0 = "Mein Tag"; d1 = "App öffnen"; d2 = "um neu zu laden"; }
        v.setTextViewText(R.id.d0, d0);
        v.setTextViewText(R.id.d1, d1);
        v.setTextViewText(R.id.d2, d2);
        v.setTextViewText(R.id.tag, heute.format(DateTimeFormatter.ofPattern("EEEE, d. MMM", Locale.GERMANY)));
        // Eine Zeile braucht etwa 23 dp, Kopf und Ränder etwa 58 dp
        int platz = hoehe <= 0 ? 3 : Math.max(1, Math.min(ZEILEN.length, (hoehe - 58) / 23));
        int n = auf.size() <= platz ? auf.size() : Math.max(1, platz - 1);
        for (int i = 0; i < ZEILEN.length; i++) {
            v.setViewVisibility(ZEILEN[i], i < n ? View.VISIBLE : View.GONE);
            if (i < n) v.setTextViewText(ZEILEN[i], auf.get(i));
        }
        v.setViewVisibility(R.id.mehr, auf.isEmpty() || auf.size() > n ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.mehr, auf.isEmpty() ? "Keine Aufgaben für heute" : auf.size() - n == 1 ? "und 1 weitere" : "und " + (auf.size() - n) + " weitere");
        v.setOnClickPendingIntent(R.id.links, oeffne(c, 1, "dienst"));
        v.setOnClickPendingIntent(R.id.rechts, oeffne(c, 2, "aufgaben"));
        return v;
    }

    /** Laufender oder nächster Dienst: Überschrift, Tag, Uhrzeit */
    static String[] dienst(JSONObject o, LocalDateTime jetzt) throws JSONException {
        JSONArray s = o.getJSONArray("s");
        LocalDate heute = jetzt.toLocalDate();
        for (int i = 0; i < s.length(); i++) {
            JSONArray x = s.getJSONArray(i);
            LocalDate tag = LocalDate.parse(x.getString(0));
            LocalDateTime von = LocalDateTime.parse(x.getString(0) + "T" + x.getString(1)), bis = LocalDateTime.parse(x.getString(0) + "T" + x.getString(2));
            if (!bis.isAfter(von)) bis = bis.plusDays(1);
            if (!bis.isAfter(jetzt)) continue;
            boolean laeuft = !von.isAfter(jetzt);
            return new String[] { laeuft ? "Dienst läuft" : "Nächster Dienst",
                laeuft || tag.equals(heute) ? "Heute" : tag.equals(heute.plusDays(1)) ? "Morgen" : tag.format(DateTimeFormatter.ofPattern("EE d. MMM", Locale.GERMANY)),
                laeuft ? "bis " + x.getString(2) + " Uhr" : x.getString(1) + " bis " + x.getString(2) };
        }
        return new String[] { "Nächster Dienst", "Noch keiner", "" };
    }

    static PendingIntent oeffne(Context c, int nr, String ziel) {
        Intent i = new Intent(c, MainActivity.class).putExtra(ZIEL, ziel).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, nr, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
