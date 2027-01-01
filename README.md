# Mary's Mind & Motion

Persönliche App mit Zeitplan (Dienste, Aufgaben, Kochen), Training, Meditation, Ernährungstracker, Zykluszeit und Reflexion.

## Direkt öffnen

https://andreasbecker1994-cpu.github.io/marys-mind-and-motion/

In Chrome über das Menü **Zum Startbildschirm hinzufügen**. Änderungen auf `main` sind nach wenigen Minuten beim nächsten Öffnen da.

## Als Android-App installieren

1. Dieses Projekt auf dem Handy im Browser öffnen.
2. Rechts oder unten auf **Releases** tippen und bei der neuesten Version `Marys-Mind-and-Motion.apk` herunterladen.
3. Die Datei öffnen und die Installation aus dieser Quelle erlauben.

Neue Fassungen aus `web/` lädt die App selbst und zeigt sie beim nächsten Öffnen. Nur bei Änderungen an der Android-Hülle, etwa am Widget, muss eine neue APK darüber installiert werden. Die Einträge bleiben dabei erhalten.

## Widget und Umzug aus Chrome

Die Android-App bringt ein Widget je Kachel mit, dazu „Alles auf einen Blick“. „Mein Tag“ zeigt neben dem nächsten Dienst die offenen Aufgaben und privaten Einträge von heute. Ein Tipp auf den Kreis hakt einen Eintrag ab, die App übernimmt das beim nächsten Öffnen. „Notizen“ zeigt die farbigen Kacheln aus den Notizen, angepinnte zuerst, das Plus öffnet eine neue Notiz. Hinzufügen geht in der App unten auf der Startseite über **Widgets**. In Chrome führt der Knopf **Widget einrichten** unten auf der Startseite durch die Installation und nimmt die Einträge direkt von App zu App mit.

## Daten

Die Handy-App speichert alles nur auf dem Gerät und arbeitet ohne Internet. Sie gleicht sich nicht mit der Fassung bei Claude ab. Beim Deinstallieren oder Löschen der Browserdaten gehen die Einträge verloren.

Nur in der Claude-Fassung verfügbar: Kalorien aus freiem Text schätzen.

## Aufbau

- `web/` die App (HTML, CSS, JavaScript). `lokal.js` speichert auf dem Gerät.
- `web/lesen.js` und `web/lesen/` lesen den Dienstplan-Screenshot direkt auf dem Gerät.
- `android/` die Hülle für Android.
- `.github/workflows/app.yml` baut bei jeder Änderung eine neue APK.
- `packen.py` bereitet eine neue Claude-Fassung in `web/` für das Handy vor und schreibt `web/stand.json`, woran die Android-App neue Dateien erkennt.

`android/app/test.keystore` ist ein Testschlüssel mit bekanntem Passwort. Für den Play Store wäre ein eigener, geheimer Schlüssel nötig.

## Quellen

Nährwerte: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel 4.0, CC BY 4.0. Markenprodukte: Open Food Facts, ODbL. Schriften: Cormorant Garamond, Figtree und Source Serif 4, SIL Open Font License. Stimme der Meditationen: künstlich erzeugt mit Supertonic 3 (Supertone, OpenRAIL-M). Symbole im Kalender: Tabler Icons, MIT. Texterkennung: Tesseract.js, Apache License 2.0.
