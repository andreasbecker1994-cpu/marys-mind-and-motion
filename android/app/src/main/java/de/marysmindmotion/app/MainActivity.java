package de.marysmindmotion.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.WindowManager;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;

/** Zeigt die Web-App aus den Assets. Alle Daten bleiben im Speicher dieser App auf dem Gerät. */
public class MainActivity extends Activity {
    private static final String HOST = "app.local";
    private static final String SEITE = "https://andreasbecker1994-cpu.github.io/marys-mind-and-motion/";
    private WebView web;
    private Stand stand;
    private volatile String empfang = "", notiz = "";
    private TextToSpeech tts;
    private boolean ttsBereit;
    private ValueCallback<Uri[]> wahl;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        tts = new TextToSpeech(this, s -> {
            if (s == TextToSpeech.SUCCESS) { tts.setLanguage(Locale.GERMANY); tts.setSpeechRate(.85f); ttsBereit = true; }
        });
        InputStream liste = null;
        try { liste = getAssets().open("stand.json"); } catch (IOException ignored) { }
        stand = new Stand(new java.io.File(getFilesDir(), "stand"), liste);
        if (b == null) { empfange(getIntent()); notiz = notiz(getIntent()); new Thread(() -> stand.hole(SEITE)).start(); }
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.grund));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bruecke(), "MaryApp");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (wahl != null) wahl.onReceiveValue(null);
                wahl = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try { startActivityForResult(i, 1); return true; } catch (Exception e) { wahl = null; return false; }
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return new WebResourceResponse("text/plain", "utf-8", 403, "Gesperrt", null, new ByteArrayInputStream(new byte[0]));
                String p = u.getPath();
                p = p == null || p.length() < 2 ? "index.html" : p.substring(1);
                try { InputStream n = stand.oeffne(p); return new WebResourceResponse(art(p), "utf-8", n != null ? n : getAssets().open(p)); }
                catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Fehlt", null, new ByteArrayInputStream(new byte[0])); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception ignored) { }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html" + (ziel(getIntent()) == null ? "" : "#" + ziel(getIntent())));
    }

    /** Vom Widget aus: gleich die passende Ansicht. Nur diese sind erlaubt. */
    private static String ziel(Intent i) {
        String z = i == null ? null : i.getStringExtra(Widget.ZIEL);
        return z != null && z.matches("dienst|aufgaben|training|meditation|ernaehrung|zyklus|reflexion|notizen") ? z : null;
    }
    /** Vom Notizen-Widget: "neu" oder Notiz/Kachel, sonst leer */
    private static String notiz(Intent i) {
        String z = i == null ? null : i.getStringExtra(Widget.NOTIZ);
        return z != null && z.matches("neu|[A-Za-z0-9]{1,60}/[A-Za-z0-9]{0,60}") ? z : "";
    }
    /** Einträge aus der Chrome-Fassung. Übernommen werden sie erst, wenn man in der App zustimmt. */
    private void empfange(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (u == null || !"marysmm".equals(u.getScheme())) return;
        String d = u.getQueryParameter("d");
        if (d != null && d.matches("[A-Za-z0-9_-]+")) empfang = d;
    }
    /** Im Widget Abgehaktes übernehmen */
    @Override protected void onResume() { super.onResume(); web.evaluateJavascript("window.ausWidget&&ausWidget()", null); }
    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        empfange(i);
        if (!empfang.isEmpty()) web.evaluateJavascript("window.empfang&&empfang()", null);
        String z = ziel(i), n = notiz(i);
        if (!n.isEmpty()) web.evaluateJavascript("window.notizAuf&&notizAuf(...'" + n + "'.split('/'))", null);
        else if (z != null) web.evaluateJavascript("document.querySelectorAll('dialog[open]').forEach(d=>d.close());go('" + z + "');scrollTo(0,0)", null);
    }

    @Override protected void onActivityResult(int n, int ok, Intent d) {
        super.onActivityResult(n, ok, d);
        if (n != 1 || wahl == null) return;
        Uri[] u = null;
        if (ok == RESULT_OK && d != null) {
            if (d.getClipData() != null) { u = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = d.getClipData().getItemAt(i).getUri(); }
            else if (d.getData() != null) u = new Uri[]{ d.getData() };
        }
        wahl.onReceiveValue(u);
        wahl = null;
    }

    private static String art(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".jpg")) return "image/jpeg";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "text/plain";
    }

    /** Zurück schließt erst ein offenes Fenster, dann die Ansicht, zuletzt die App. */
    @Override public void onBackPressed() {
        web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return 1}return 0})()", r -> {
            if ("1".equals(r)) return;
            if (web.canGoBack()) web.goBack(); else finish();
        });
    }
    @Override protected void onDestroy() { tts.shutdown(); web.destroy(); super.onDestroy(); }

    private class Bruecke {
        @JavascriptInterface public void sprich(String t) { if (ttsBereit) tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "m"); }
        @JavascriptInterface public void widget(String json) { Widget.merke(getApplicationContext(), json); }
        @JavascriptInterface public String erledigt() { return Widget.fertig(getApplicationContext()); }
        @JavascriptInterface public void uebernommen(String json) { Widget.uebernommen(getApplicationContext(), json); }
        @JavascriptInterface public boolean anheften(String name) { return Kachel.anheften(getApplicationContext(), name); }
        @JavascriptInterface public String notiz() { String d = notiz; notiz = ""; return d; }
        @JavascriptInterface public String holen() { String d = empfang; empfang = ""; return d; }
        @JavascriptInterface public void still() { if (ttsBereit) tts.stop(); }
        @JavascriptInterface public void wach(boolean an) {
            runOnUiThread(() -> { if (an) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
    }
}
