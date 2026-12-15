"""Genera, para cada foto de producto:
- data/image-sizes.json: ancho y alto reales (la web no agranda una foto más allá de su resolución).
- data/image-quality.json: puntaje de 0 a 100 para elegir qué foto mostrar en grande.
  Combina resolución, nitidez y si el fondo es blanco limpio (un equipo cortado por el borde
  o sobre fondo gris puntúa bajo).
Uso: python scripts/image-sizes.py"""
import json, os
import numpy as np
from PIL import Image, ImageFilter

root = os.path.join(os.path.dirname(__file__), "..", "public")
sizes, quality = {}, {}
for d, _, files in os.walk(os.path.join(root, "products")):
    for f in sorted(files):
        p = os.path.join(d, f)
        im = Image.open(p).convert("RGB")
        w, h = im.size
        key = "/" + os.path.relpath(p, root).replace(os.sep, "/")
        sizes[key] = [w, h]

        a = np.asarray(im).astype(int)
        b = max(2, int(min(h, w) * 0.02))
        border = np.concatenate([a[:b].reshape(-1, 3), a[-b:].reshape(-1, 3), a[:, :b].reshape(-1, 3), a[:, -b:].reshape(-1, 3)])
        edge = float((border.min(1) >= 240).mean())

        g = im.convert("L")
        g.thumbnail((600, 600))
        lap = np.asarray(g.filter(ImageFilter.FIND_EDGES)).astype(float)
        sharp = float(lap.var())

        res = min(max(w, h), 1400) / 1400
        sharp_f = min(1.0, max(0.3, sharp / 600))
        edge_f = 1.0 if edge >= 0.97 else 0.75 if edge >= 0.9 else 0.5 if edge >= 0.8 else 0.25
        quality[key] = round(100 * res * sharp_f * edge_f)

data = os.path.join(root, "..", "data")
json.dump(dict(sorted(sizes.items())), open(os.path.join(data, "image-sizes.json"), "w"), indent=0)
json.dump(dict(sorted(quality.items())), open(os.path.join(data, "image-quality.json"), "w"), indent=0)
print(len(sizes), "fotos")
