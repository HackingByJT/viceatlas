"""Regenera las teselas base de zoom 0 y 1 desde las de zoom 2.

Las teselas de zoom 2 son la fuente raster de mayor resolución
(1024 px por cada 64 unidades del mapa). Las de zoom 0 y 1 que
venían en el proyecto estaban más borrosas y los canales estrechos
entre islas se cerraban al reducirlas. Aquí se derivan de zoom 2
con reducción Lanczos y un enfoque suave, conservando exactamente
la misma lista de archivos, tamaño (1024x1024) y formato WebP.

Uso:  python3 regenerate_tiles.py   (requiere Pillow)
"""

import os
import re

from PIL import Image, ImageFilter

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public", "base")
WATER = {"day": (1, 90, 144), "night": (9, 24, 44)}  # #015a90 / #09182c
PX_PER_UNIT_Z2 = 16  # tesela z2: 1024 px / 64 unidades


def regenerate(mode, z, tx, ty):
    units = 256 / 2**z  # unidades del mapa que cubre la tesela
    x0, y0 = tx * units, ty * units
    size = int(units * PX_PER_UNIT_Z2)
    canvas = Image.new("RGB", (size, size), WATER[mode])
    for zy in range(int(y0 // 64), int((y0 + units - 1) // 64) + 1):
        for zx in range(int(x0 // 64), int((x0 + units - 1) // 64) + 1):
            path = os.path.join(BASE, f"{mode}-2-{zy}-{zx}.webp")
            if os.path.exists(path):
                tile = Image.open(path).convert("RGB")
                canvas.paste(
                    tile,
                    (int((zx * 64 - x0) * PX_PER_UNIT_Z2),
                     int((zy * 64 - y0) * PX_PER_UNIT_Z2)),
                )
    out = canvas.resize((1024, 1024), Image.LANCZOS)
    out = out.filter(ImageFilter.UnsharpMask(radius=2, percent=55, threshold=2))
    out.save(os.path.join(BASE, f"{mode}-{z}-{ty}-{tx}.webp"),
             "WEBP", quality=80, method=6)


def main():
    pattern = re.compile(r"^(day|night)-([01])-(\d+)-(\d+)\.webp$")
    done = 0
    for name in sorted(os.listdir(BASE)):
        match = pattern.match(name)
        if match:
            mode, z, ty, tx = match.groups()
            regenerate(mode, int(z), int(tx), int(ty))
            done += 1
    print(f"{done} teselas regeneradas (zoom 0 y 1, día y noche)")


if __name__ == "__main__":
    main()
