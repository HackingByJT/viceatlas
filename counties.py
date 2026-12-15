#!/usr/bin/env python3
"""Genera areas.json: la partición de Leonida en sus cinco condados.

El mapa oficial de Rockstar imprime los nombres de los condados pero no
dibuja ninguna línea entre ellos, así que no existen límites oficiales que
copiar. Esta partición se ancla a la lista de regiones del juego publicada
por PowerPyx (qué lugares pertenecen a cada condado) y a las subregiones
impresas en el mapa (North Kelly, West Vice-Dale, North Mariana, etc.):
cada lugar con nombre cae en el condado que le corresponde y los cinco
polígonos comparten borde, sin huecos ni solapes, cubriendo también las
aguas de cada condado. Así todo punto del catálogo tiene condado y el
progreso por condado suma el total.

Uso: python3 counties.py
"""

import json
import pathlib

ROOT = pathlib.Path(__file__).parent

# Red de bordes compartidos. Cada polígono reutiliza los mismos vértices
# que sus vecinos, por lo que la partición no deja huecos ni solapes.
POLYGONS = {
    "Lummox": [
        (60, 100), (750, 100), (750, 335), (600, 328), (545, 324),
        (510, 318), (470, 316), (435, 320), (410, 318), (380, 322),
        (340, 328), (300, 334), (255, 332), (200, 338), (60, 340),
    ],
    "Kelly": [
        (60, 340), (200, 338), (255, 332), (300, 334), (340, 328),
        (380, 322), (410, 318), (435, 320), (438, 345), (442, 375),
        (446, 405), (450, 445), (442, 465), (436, 485), (428, 510),
        (418, 532), (415, 540), (390, 515), (355, 504), (320, 500),
        (260, 496), (180, 500), (60, 502),
    ],
    "Leonard": [
        (435, 320), (470, 316), (510, 318), (545, 324), (600, 328),
        (750, 335), (750, 424), (620, 424), (545, 425), (505, 427),
        (475, 432), (450, 445), (446, 405), (442, 375), (438, 345),
    ],
    "Vice-Dale": [
        (450, 445), (475, 432), (505, 427), (545, 425), (620, 424),
        (750, 424), (750, 625), (580, 622), (510, 618), (470, 614),
        (435, 616), (405, 620), (408, 595), (412, 565), (415, 540),
        (418, 532), (428, 510), (436, 485), (442, 465),
    ],
    "Mariana": [
        (60, 502), (180, 500), (260, 496), (320, 500), (355, 504),
        (390, 515), (415, 540), (412, 565), (408, 595), (405, 620),
        (435, 616), (470, 614), (510, 618), (580, 622), (750, 625),
        (750, 890), (60, 890),
    ],
}

# Lugares ancla: condado según la lista de regiones del juego.
ANCHORS = {
    "Mount Kalaga National Park": "Lummox",
    "Bonanza": "Lummox",
    "Saint Attaway Islands": "Lummox",
    "Hyde Island": "Lummox",
    "Millport": "Lummox",
    "Lake Tallaloko": "Lummox",
    "Zephyr Islands": "Lummox",
    "Port Gellhorn": "Kelly",
    "Draper Island": "Kelly",
    "Manifest Canyon": "Kelly",
    "Frogswater": "Kelly",
    "Ambrosia": "Kelly",
    "Buckskin Swamp": "Kelly",
    "Emerald Springs": "Kelly",
    "Gellhorn": "Kelly",
    "Lake Leonida": "Leonard",
    "Belville": "Leonard",
    "Waning Sands": "Leonard",
    "Little Hardin Island": "Leonard",
    "Vice City": "Vice-Dale",
    "Vice Beach": "Vice-Dale",
    "Hamlet": "Vice-Dale",
    "VCIA": "Vice-Dale",
    "Gloriana Key": "Vice-Dale",
    "Peacock Estates": "Vice-Dale",
    "Capri": "Mariana",
    "Watson Bay": "Mariana",
    "Grassrivers": "Mariana",
    "Pelican Valley": "Mariana",
    "Key Lento": "Mariana",
    "Southwind": "Mariana",
    "Mile Zero Air Station": "Mariana",
    "Abismo Key": "Mariana",
    "Corsair Key": "Mariana",
}


def inside(ring, x, y):
    result = False
    for i in range(len(ring)):
        x1, y1 = ring[i - 1]
        x2, y2 = ring[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            result = not result
    return result


def counties_at(x, y):
    return [name for name, ring in POLYGONS.items() if inside(ring, x, y)]


def main():
    towns = {t["name"]: t for t in json.loads((ROOT / "towns.json").read_text())}
    for name, expected in ANCHORS.items():
        town = towns[name]
        found = counties_at(town["x"], town["y"])
        assert found == [expected], f"{name}: esperado {expected}, obtenido {found}"
    # Sin huecos ni solapes en toda la extensión del mapa.
    for x in range(65, 750, 5):
        for y in range(105, 890, 5):
            found = counties_at(x + 0.37, y + 0.61)
            assert len(found) == 1, f"({x}, {y}): {found}"
    areas = {
        name: {
            "type": "MultiPolygon",
            "coordinates": [[[list(point) for point in ring] + [list(ring[0])]]],
        }
        for name, ring in POLYGONS.items()
    }
    (ROOT / "areas.json").write_text(json.dumps(areas, separators=(",", ":")) + "\n")
    print("areas.json generado:", ", ".join(POLYGONS))


if __name__ == "__main__":
    main()
