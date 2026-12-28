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
UA = "PuertoNeonMuseumBot/1.0 (https://github.com/santihernandis/puerto-neon)"

# (id, titulo, autor, anio, commons_file, max_px_alta)
OBRAS = [
    ("meninas", "Las meninas", "Diego Velázquez", "1656",
     "Las Meninas, by Diego Velázquez, from Prado in Google Earth.jpg", 1600),
    ("breda", "La rendición de Breda", "Diego Velázquez", "1635",
     "Velazquez-The Surrender of Breda.jpg", 1600),
    ("hilanderas", "Las hilanderas", "Diego Velázquez", "c. 1657",
     "Velazquez-las hilanderas.jpg", 1600),
    ("baco", "El triunfo de Baco (Los borrachos)", "Diego Velázquez", "1629",
     "Diego Velázquez - The Triumph of Bacchus (Los Borrachos, The Topers) - WGA24375.jpg", 1024),
    ("carlos_v", "Carlos V en la batalla de Mühlberg", "Tiziano", "1548",
     "Carlos V en Mühlberg, by Titian, from Prado in Google Earth.jpg", 1600),
    ("caballero", "El caballero de la mano en el pecho", "El Greco", "c. 1580",
     "El caballero de la mano en el pecho, by El Greco, from Prado in Google Earth.jpg", 1024),
    ("adoracion", "La adoración de los pastores", "El Greco", "1612-1614",
     "La adoración de los pastores (El Greco).jpg", 1024),
    ("tres_gracias", "Las tres Gracias", "Peter Paul Rubens", "c. 1630-1635",
     "The Three Graces, by Peter Paul Rubens, from Prado in Google Earth.jpg", 1600),
    ("descendimiento", "El descendimiento", "Rogier van der Weyden", "c. 1435",
     "El Descendimiento, by Rogier van der Weyden, from Prado in Google Earth.jpg", 1600),
    ("durero", "Autorretrato", "Alberto Durero", "1498",
     "Selbstporträt, by Albrecht Dürer, from Prado in Google Earth.jpg", 1024),
]

def api_query(titles, thumb_w=1800):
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

def fetch_bytes(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 3:
                wait = 8 * (attempt + 1)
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
    print("Consultando metadatos y licencias en Wikimedia Commons...", flush=True)
    data = api_query([o[4] for o in OBRAS], thumb_w=1800)
    by_title = {}
    for pid, p in data.get("query", {}).get("pages", {}).items():
        if int(pid) > 0 and p.get("imageinfo"):
            by_title[p["title"]] = p["imageinfo"][0]
    norm = {n["from"]: n["to"] for n in data.get("query", {}).get("normalized", [])}

    creditos = [
        "# Créditos de las obras del Museo del Prado\n",
        "Todas las imágenes corresponden a obras históricas de dominio público obtenidas de Wikimedia Commons con licencia comprobada archivo por archivo.\n",
        "| ID | Obra | Autor | Año | Licencia comprobada | Archivo / Enlace |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    total_bytes = 0

    for cid, titulo, autor, anio, fname, max_px in OBRAS:
        key = norm.get("File:" + fname, "File:" + fname)
        ii = by_title.get(key)
        if not ii:
            print(f"ERROR: No se encontró {fname}", file=sys.stderr)
            sys.exit(1)
        meta = ii.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "")
        if "public domain" not in lic.lower() and "cc0" not in lic.lower():
            print(f"ERROR: Licencia no válida para {cid}: {lic}", file=sys.stderr)
            sys.exit(1)

        out_hi = os.path.join(OUT_DIR, f"{cid}.webp")
        out_lo = os.path.join(LOW_DIR, f"{cid}.webp")
        desc_url = ii.get("descriptionurl", "")
        dl_url = ii.get("thumburl") if ii.get("width", 0) > 1800 and ii.get("thumburl") else ii.get("url")

        if os.path.exists(out_hi) and os.path.exists(out_lo):
            s_hi = os.path.getsize(out_hi)
            s_lo = os.path.getsize(out_lo)
            print(f"[CACHE] {cid}: {s_hi//1024} KB / low {s_lo//1024} KB ({lic})", flush=True)
        else:
            print(f"[DESCARGA] {cid} ({lic})...", flush=True)
            raw = fetch_bytes(dl_url)
            img = Image.open(io.BytesIO(raw))
            sz_hi, s_hi = save_webp(img, out_hi, max_px, quality=82)
            sz_lo, s_lo = save_webp(img, out_lo, 512, quality=76)
            print(f"  -> {sz_hi[0]}x{sz_hi[1]} ({s_hi//1024} KB) | low {sz_lo[0]}x{sz_lo[1]} ({s_lo//1024} KB)", flush=True)
            time.sleep(3.5)

        total_bytes += s_hi + s_lo
        creditos.append(f"| `{cid}` | *{titulo}* | {autor} | {anio} | {lic} | [{fname}]({desc_url}) |")

    creditos.append(f"\nPeso total en disco (alta + low): {total_bytes / (1024*1024):.2f} MB.\n")
    with open(os.path.join(OUT_DIR, "CREDITOS.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(creditos))
    print(f"\nListo. Total: {total_bytes / (1024*1024):.2f} MB. Créditos en museo/CREDITOS.md")

if __name__ == "__main__":
    main()
