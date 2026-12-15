"""Genera data/image-sizes.json con el ancho y alto de cada foto de producto.
La web lo usa para no agrandar una foto más allá de su resolución real (evita que se vea pixelada).
Uso: python scripts/image-sizes.py"""
import json, os
from PIL import Image

root = os.path.join(os.path.dirname(__file__), "..", "public")
out = {}
for d, _, files in os.walk(os.path.join(root, "products")):
    for f in sorted(files):
        p = os.path.join(d, f)
        w, h = Image.open(p).size
        out["/" + os.path.relpath(p, root).replace(os.sep, "/")] = [w, h]
json.dump(dict(sorted(out.items())), open(os.path.join(root, "..", "data", "image-sizes.json"), "w"), indent=0)
print(len(out), "fotos")
