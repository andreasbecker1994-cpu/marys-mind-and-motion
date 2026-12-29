"""Macht aus der Claude-Fassung in web/ die Handy-Fassung: lokale Speicherung und eingebettete Schriften."""
import pathlib
w=pathlib.Path(__file__).parent/'web';p=w/'index.html';h=p.read_text()
i=h.find('<link rel="stylesheet" href="https://fonts.googleapis.com')
if i>=0:h=h[:i]+'<link rel="stylesheet" href="schrift/schrift.css">'+h[h.index('>',i)+1:]
if 'lokal.js' not in h:h=h.replace('<script src="data.js">','<script src="lokal.js"></script><script src="data.js">')
p.write_text(h)
