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
import java.util.Locale;

/** Zeigt die Web-App aus den Assets. Alle Daten bleiben im Speicher dieser App auf dem Gerät. */
public class MainActivity extends Activity {
    private static final String HOST = "app.local";
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsBereit;
    private ValueCallback<Uri[]> wahl;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        tts = new TextToSpeech(this, s -> {
            if (s == TextToSpeech.SUCCESS) { tts.setLanguage(Locale.GERMANY); tts.setSpeechRate(.85f); ttsBereit = true; }
        });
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
                try { return new WebResourceResponse(art(p), "utf-8", getAssets().open(p)); }
                catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Fehlt", null, new ByteArrayInputStream(new byte[0])); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception ignored) { }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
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
        @JavascriptInterface public void still() { if (ttsBereit) tts.stop(); }
        @JavascriptInterface public void wach(boolean an) {
            runOnUiThread(() -> { if (an) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
    }
}
