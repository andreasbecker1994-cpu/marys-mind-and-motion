# Mary's Mind & Motion

Persönliche App mit Dienstplan, Kalender, Training, Meditation, Ernährungstracker und Reflexion.

## Direkt öffnen

https://andreasbecker1994-cpu.github.io/marys-mind-and-motion/

In Chrome über das Menü **Zum Startbildschirm hinzufügen**. Änderungen auf `main` sind nach wenigen Minuten beim nächsten Öffnen da.

## Als Android-App installieren

1. Dieses Projekt auf dem Handy im Browser öffnen.
2. Rechts oder unten auf **Releases** tippen und bei der neuesten Version `Marys-Mind-and-Motion.apk` herunterladen.
3. Die Datei öffnen und die Installation aus dieser Quelle erlauben.

Eine neuere Version lässt sich einfach darüber installieren, die Einträge bleiben erhalten.

## Daten

Die Handy-App speichert alles nur auf dem Gerät und arbeitet ohne Internet. Sie gleicht sich nicht automatisch mit der Fassung bei Claude ab. Übertragen geht auf der Startseite unter **Daten sichern oder übertragen**. Beim Deinstallieren gehen die Einträge verloren, deshalb vorher sichern.

Nur in der Claude-Fassung verfügbar: Kalorien aus freiem Text schätzen und Dienstpläne aus Bildschirmfotos lesen.

## Aufbau

- `web/` die App (HTML, CSS, JavaScript). `lokal.js` speichert auf dem Gerät.
- `android/` die Hülle für Android.
- `.github/workflows/app.yml` baut bei jeder Änderung eine neue APK.
- `packen.py` bereitet eine neue Claude-Fassung in `web/` für das Handy vor.

`android/app/test.keystore` ist ein Testschlüssel mit bekanntem Passwort. Für den Play Store wäre ein eigener, geheimer Schlüssel nötig.

## Quellen

Nährwerte: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel 4.0, CC BY 4.0. Markenprodukte: Open Food Facts, ODbL. Schriften: Cormorant Garamond und Figtree, SIL Open Font License.
