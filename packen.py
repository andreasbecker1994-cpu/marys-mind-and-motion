"""Macht aus der Claude-Fassung in web/ die Handy-Fassung: lokale Speicherung und eingebettete Schriften."""
import pathlib
w=pathlib.Path(__file__).parent/'web';p=w/'index.html';h=p.read_text()
i=h.find('<link rel="stylesheet" href="https://fonts.googleapis.com')
if i>=0:h=h[:i]+'<link rel="stylesheet" href="schrift/schrift.css">'+h[h.index('>',i)+1:]
if 'lokal.js' not in h:h=h.replace('<script src="data.js">','<script src="lokal.js"></script><script src="lesen.js"></script><script src="data.js">')
p.write_text(h)
h=p.read_text()
if 'manifest.webmanifest' not in h:p.write_text(h.replace('</head>','<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="symbol-gruen-192.png"><link rel="apple-touch-icon" href="symbol-gruen-192.png"></head>',1))

# Liste aller Dateien mit Prüfsumme: daran erkennt die Android-App, was sie neu laden muss
import hashlib,json,re
v=re.search(r'Version (\d+)\.(\d+)\.(\d+)',p.read_text());z=[int(x) for x in v.groups()]
f={str(x.relative_to(w)).replace('\\','/'):hashlib.sha256(x.read_bytes()).hexdigest() for x in sorted(w.rglob('*')) if x.is_file() and x.name not in('stand.json','sw.js')}
(w/'stand.json').write_text(json.dumps({'n':z[0]*10000+z[1]*100+z[2],'v':'.'.join(v.groups()),'f':f},separators=(',',':')))
