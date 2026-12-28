#!/usr/bin/env python3
"""Descarga cuadros de dominio público desde Wikimedia Commons, verifica la licencia
en la ficha de cada archivo y genera versiones WebP para calidad alta/media y mínima (low).
También genera museo/CREDITOS.md con título, autor, enlace y licencia comprobada.
"""
import io
import json
import os
import sys
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(ROOT, "museo")
LOW_DIR = os.path.join(OUT_DIR, "low")
UA = "PuertoNeonMuseumBot/1.1 (https://github.com/santihernandis/puerto-neon; contact@puertoneon.example)"

# (id, titulo, autor, anio, commons_file_o_lista, max_px_alta, quality)
OBRAS = [
    # Entrega 1 (10 obras ya en disco)
    ("meninas", "Las meninas", "Diego Velázquez", "1656",
     ["Las Meninas, by Diego Velázquez, from Prado in Google Earth.jpg"], 1600, 82),
    ("breda", "La rendición de Breda", "Diego Velázquez", "1635",
     ["Velazquez-The Surrender of Breda.jpg"], 1600, 82),
    ("hilanderas", "Las hilanderas", "Diego Velázquez", "c. 1657",
     ["Velazquez-las hilanderas.jpg"], 1600, 82),
    ("baco", "El triunfo de Baco (Los borrachos)", "Diego Velázquez", "1629",
     ["Diego Velázquez - The Triumph of Bacchus (Los Borrachos, The Topers) - WGA24375.jpg"], 1024, 80),
    ("carlos_v", "Carlos V en la batalla de Mühlberg", "Tiziano", "1548",
     ["Carlos V en Mühlberg, by Titian, from Prado in Google Earth.jpg"], 1600, 82),
    ("caballero", "El caballero de la mano en el pecho", "El Greco", "c. 1580",
     ["El caballero de la mano en el pecho, by El Greco, from Prado in Google Earth.jpg"], 1024, 80),
    ("adoracion", "La adoración de los pastores", "El Greco", "1612-1614",
     ["La adoración de los pastores (El Greco).jpg"], 1024, 80),
    ("tres_gracias", "Las tres Gracias", "Peter Paul Rubens", "c. 1630-1635",
     ["The Three Graces, by Peter Paul Rubens, from Prado in Google Earth.jpg"], 1600, 82),
    ("descendimiento", "El descendimiento", "Rogier van der Weyden", "c. 1435",
     ["El Descendimiento, by Rogier van der Weyden, from Prado in Google Earth.jpg"], 1600, 82),
    ("durero", "Autorretrato", "Alberto Durero", "1498",
     ["Selbstporträt, by Albrecht Dürer, from Prado in Google Earth.jpg"], 1024, 80),
    # Entrega 2 (15 obras restantes de Planta Noble)
    ("jardin", "El jardín de las delicias", "El Bosco", "c. 1490-1500",
     ["The Garden of Earthly Delights by Bosch High Resolution.jpg"], 1600, 78),
    ("muerte", "El triunfo de la Muerte", "Pieter Brueghel el Viejo", "c. 1562",
     ["The Triumph of Death by Pieter Bruegel the Elder.jpg"], 1024, 78),
    ("estigia", "El paso de la laguna Estigia", "Joachim Patinir", "c. 1520-1524",
     ["Crossing the River Styx.jpg", "Joachim Patinir - Landscape with Charon Crossing the Styx - WGA17087.jpg"], 1024, 78),
    ("anunciacion", "La Anunciación", "Fra Angelico", "c. 1425-1426",
     ["La Anunciación, by Fra Angelico, from Prado in Google Earth.jpg"], 1024, 78),
    ("cardenal", "El Cardenal", "Rafael", "c. 1510-1511",
     ["Portrait of a Cardinal, by Raffael, from Prado in Google Earth.jpg"], 1024, 78),
    ("tres_mayo", "El tres de mayo de 1808 en Madrid", "Francisco de Goya", "1814",
     ["El Tres de Mayo, by Francisco de Goya, from Prado in Google Earth.jpg"], 1400, 78),
    ("dos_mayo", "El dos de mayo de 1808 en Madrid", "Francisco de Goya", "1814",
     ["El dos de mayo de 1808 en Madrid.jpg"], 1024, 78),
    ("carlos_iv", "La familia de Carlos IV", "Francisco de Goya", "1800",
     ["La familia de Carlos IV.jpg"], 1024, 78),
    ("maja_v", "La maja vestida", "Francisco de Goya", "c. 1800-1805",
     ["Maja vestida (Prado).jpg"], 1024, 78),
    ("maja_d", "La maja desnuda", "Francisco de Goya", "c. 1797-1800",
     ["Maja desnuda (museo del Prado).jpg"], 1024, 78),
    ("saturno", "Saturno devorando a su hijo", "Francisco de Goya", "1819-1823",
     ["Francisco de Goya, Saturno devorando a su hijo (1819-1823).jpg"], 1024, 78),
    ("perro", "Perro semihundido", "Francisco de Goya", "1819-1823",
     ["Goya Dog.jpg", "Francisco de Goya y Lucientes - The Dog - Google Art Project.jpg", "Perro semihundido (Juan Laurent) 2.jpg"], 1024, 78),
    ("duelo", "Duelo a garrotazos", "Francisco de Goya", "1819-1823",
     ["Francisco de Goya y Lucientes - Duelo a garrotazos.jpg"], 1024, 78),
    ("san_felipe", "El martirio de San Felipe", "José de Ribera", "1639",
     ["Ribera - Martirio de san Felipe, P001101.jpg"], 1024, 78),
    ("agnus", "Agnus Dei", "Francisco de Zurbarán", "c. 1635-1640",
     ["Francisco de Zurbarán 006.jpg", "Agnus Dei (Zurbarán).jpg", "Zurbaran-Agnus Dei.jpg"], 1024, 78),
]

def api_query(titles, thumb_w=1600):
    for attempt in range(4):
        try:
            url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
                "action": "query",
                "titles": "|".join("File:" + t for t in titles),
                "prop": "imageinfo",
                "iiprop": "url|size|extmetadata",
                "iiurlwidth": thumb_w,
                "format": "json",
            })
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 3:
                wait = 10 * (attempt + 1)
                print(f"  API 429, esperando {wait}s...", flush=True)
                time.sleep(wait)
                continue
            raise

def fetch_bytes(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 3:
                wait = 10 * (attempt + 1)
                print(f"  429 rate-limit, esperando {wait}s...", flush=True)
                time.sleep(wait)
                continue
            raise

def save_webp(img, path, max_side, quality):
    im = img.convert("RGB")
    w, h = im.size
    scale = min(1.0, max_side / max(w, h))
    if scale < 1.0:
        im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)
    im.save(path, "WEBP", quality=quality, method=5)
    return im.size, os.path.getsize(path)

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(LOW_DIR, exist_ok=True)
    all_titles = []
    for o in OBRAS:
        all_titles.extend(o[4])
    print(f"Consultando metadatos de {len(all_titles)} candidatos en Wikimedia Commons...", flush=True)
    time.sleep(4)
    by_title = {}
    norm = {}
    # consultar en lotes de 20 títulos
    for i in range(0, len(all_titles), 20):
        data = api_query(all_titles[i:i+20], thumb_w=1600)
        for pid, p in data.get("query", {}).get("pages", {}).items():
            if int(pid) > 0 and p.get("imageinfo"):
                by_title[p["title"]] = p["imageinfo"][0]
        for n in data.get("query", {}).get("normalized", []):
            norm[n["from"]] = n["to"]
        time.sleep(2.5)

    creditos = [
        "# Créditos de las obras del Museo del Prado\n",
        "Todas las imágenes corresponden a obras históricas de dominio público obtenidas de Wikimedia Commons con licencia comprobada archivo por archivo.\n",
        "| ID | Obra | Autor | Año | Licencia comprobada | Archivo / Enlace |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    total_bytes = 0

    for cid, titulo, autor, anio, fnames, max_px, qual in OBRAS:
        chosen_fname, ii = None, None
        for fname in fnames:
            key = norm.get("File:" + fname, "File:" + fname)
            if key in by_title:
                chosen_fname, ii = fname, by_title[key]
                break
        if not ii:
            print(f"ERROR: No se encontró ningún candidato para {cid}: {fnames}", file=sys.stderr)
            sys.exit(1)
        meta = ii.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "")
        if "public domain" not in lic.lower() and "cc0" not in lic.lower():
            print(f"ERROR: Licencia no válida para {cid}: {lic}", file=sys.stderr)
            sys.exit(1)

        out_hi = os.path.join(OUT_DIR, f"{cid}.webp")
        out_lo = os.path.join(LOW_DIR, f"{cid}.webp")
        desc_url = ii.get("descriptionurl", "")
        dl_url = ii.get("thumburl") if ii.get("width", 0) > 1600 and ii.get("thumburl") else ii.get("url")

        if os.path.exists(out_hi) and os.path.exists(out_lo):
            s_hi = os.path.getsize(out_hi)
            s_lo = os.path.getsize(out_lo)
            print(f"[CACHE] {cid}: {s_hi//1024} KB / low {s_lo//1024} KB ({lic})", flush=True)
        else:
            print(f"[DESCARGA] {cid} ({lic})...", flush=True)
            raw = fetch_bytes(dl_url)
            img = Image.open(io.BytesIO(raw))
            sz_hi, s_hi = save_webp(img, out_hi, max_px, quality=qual)
            sz_lo, s_lo = save_webp(img, out_lo, 512, quality=72)
            print(f"  -> {sz_hi[0]}x{sz_hi[1]} ({s_hi//1024} KB) | low {sz_lo[0]}x{sz_lo[1]} ({s_lo//1024} KB)", flush=True)
            time.sleep(3.5)

        total_bytes += s_hi + s_lo
        creditos.append(f"| `{cid}` | *{titulo}* | {autor} | {anio} | {lic} | [{chosen_fname}]({desc_url}) |")

    creditos.append(f"\nPeso total en disco (alta + low): {total_bytes / (1024*1024):.2f} MB.\n")
    with open(os.path.join(OUT_DIR, "CREDITOS.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(creditos))
    print(f"\nListo. Total: {total_bytes / (1024*1024):.2f} MB. Créditos en museo/CREDITOS.md")

if __name__ == "__main__":
    main()
