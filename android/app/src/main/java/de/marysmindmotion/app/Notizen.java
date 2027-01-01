package de.marysmindmotion.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Widget "Notizen": die kleinen farbigen Kacheln aus der App, angepinnte zuerst. Antippen öffnet die Kachel, das Plus eine neue Notiz. */
public class Notizen extends AppWidgetProvider {
    private static final int[] REIHEN = { R.id.r1, R.id.r2, R.id.r3, R.id.r4 };

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) zeige(c, m, id); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { zeige(c, m, id); }
    static void alle(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, Notizen.class))) zeige(c, m, id);
    }
    private static void zeige(Context c, AppWidgetManager m, int id) {
        Bundle o = m.getAppWidgetOptions(id);
        // Im Hochformat gelten die größte Höhe und die kleinste Breite
        m.updateAppWidget(id, bild(c, c.getSharedPreferences("widget", 0).getString("daten", null),
            o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0), o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0)));
    }
    /** Reihen und Spalten nach der Größe des Widgets in dp */
    static int[] raster(int hoehe, int breite) {
        return new int[] { hoehe <= 0 ? 1 : Math.max(1, Math.min(REIHEN.length, (hoehe - 56) / 64)), breite > 0 && breite < 200 ? 1 : 2 };
    }

    static RemoteViews bild(Context c, String json, int hoehe, int breite) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_notizen);
        JSONArray n = null;
        if (json != null) try { n = new JSONObject(json).optJSONArray("nt"); } catch (JSONException ignored) { }
        int anzahl = n == null ? 0 : n.length(), sp = raster(hoehe, breite)[1], re = raster(hoehe, breite)[0];
        for (int r = 0; r < REIHEN.length; r++) {
            v.removeAllViews(REIHEN[r]);
            boolean da = r < re && r * sp < anzahl;
            // Leere Reihen behalten ihren Platz, damit eine einzelne Kachel nicht riesig wird
            v.setViewVisibility(REIHEN[r], da ? View.VISIBLE : r < re && anzahl > 0 ? View.INVISIBLE : View.GONE);
            if (da) for (int s = 0; s < sp; s++) v.addView(REIHEN[r], karte(c, n, r * sp + s));
        }
        v.setViewVisibility(R.id.leer, anzahl == 0 ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.leer, json == null || n == null ? "App einmal öffnen" : "Noch keine Notiz. Tippe auf das Plus.");
        v.setOnClickPendingIntent(android.R.id.background, Widget.oeffne(c, 40, "notizen"));
        v.setOnClickPendingIntent(R.id.neu, Widget.oeffne(c, 41, "notizen", "neu"));
        return v;
    }
    private static RemoteViews karte(Context c, JSONArray n, int i) {
        RemoteViews k = new RemoteViews(c.getPackageName(), R.layout.widget_notiz);
        JSONArray x = n.optJSONArray(i);
        if (x == null) { k.setViewVisibility(R.id.karte, View.INVISIBLE); return k; }
        String t = x.optString(2), s = x.optString(3);
        int f;
        try { f = Color.parseColor(x.optString(4)); } catch (RuntimeException e) { f = 0xFFFBE9A6; }
        k.setInt(R.id.farbe, "setColorFilter", f);
        k.setTextViewText(R.id.d0, t);
        k.setViewVisibility(R.id.d0, t.isEmpty() ? View.GONE : View.VISIBLE);
        k.setTextViewText(R.id.d1, s);
        k.setViewVisibility(R.id.d1, s.isEmpty() ? View.GONE : View.VISIBLE);
        k.setViewVisibility(R.id.nadel, x.optInt(5) == 1 ? View.VISIBLE : View.GONE);
        k.setOnClickPendingIntent(R.id.karte, Widget.oeffne(c, 50 + i, "notizen", x.optString(0) + "/" + x.optString(1)));
        return k;
    }
}
