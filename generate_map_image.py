import io, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageFilter, ImageEnhance

# Teselas zoom 4 del proyecto Open GTA 6 Map (CC BY 4.0): cada una cubre
# 16 unidades del mapa y trae 1024 px. Se unen en una sola imagen de
# 24 px por unidad (11.784 x 13.800 px, muy por encima de FHD) con
# realce de nitidez, para que el fondo se vea nítido a cualquier zoom sin
# depender de que carguen cientos de teselas sueltas.
Z = 4
TILE_UNITS = 256 // 2**Z          # 16
PX_PER_UNIT = 24
TILE_PX = TILE_UNITS * PX_PER_UNIT  # 384
X0, X1, Y0, Y1 = 176, 667, 200, 775  # límites del mapa en ViceAtlas
TX0, TX1 = X0 // TILE_UNITS, X1 // TILE_UNITS
TY0, TY1 = Y0 // TILE_UNITS, Y1 // TILE_UNITS

def fetch(args):
    mode, ty, tx = args
    url = f"https://fbritoferreira.github.io/gta6/tiles/{mode}/{Z}/{Z},{ty},{tx}.webp"
    try:
        data = urllib.request.urlopen(url, timeout=30).read()
        im = Image.open(io.BytesIO(data)).convert("RGB")
        return ty, tx, im.resize((TILE_PX, TILE_PX), Image.LANCZOS)
    except Exception as e:
        print("fallo", mode, ty, tx, e)
        return ty, tx, None

for mode in ["day", "night"]:
    W = (TX1 - TX0 + 1) * TILE_PX
    H = (TY1 - TY0 + 1) * TILE_PX
    canvas = Image.new("RGB", (W, H), (1, 90, 144) if mode == "day" else (9, 24, 44))
    jobs = [(mode, ty, tx) for ty in range(TY0, TY1 + 1) for tx in range(TX0, TX1 + 1)]
    ok = 0
    with ThreadPoolExecutor(max_workers=16) as ex:
        for ty, tx, im in ex.map(fetch, jobs):
            if im is not None:
                canvas.paste(im, ((tx - TX0) * TILE_PX, (ty - TY0) * TILE_PX))
                ok += 1
    print(mode, "teselas", ok, "/", len(jobs))
    # Recorte exacto a los límites del mapa
    left = int((X0 - TX0 * TILE_UNITS) * PX_PER_UNIT)
    top = int((Y0 - TY0 * TILE_UNITS) * PX_PER_UNIT)
    canvas = canvas.crop((left, top, left + (X1 - X0) * PX_PER_UNIT, top + (Y1 - Y0) * PX_PER_UNIT))
    # Realce: nitidez y un punto de contraste/color
    canvas = canvas.filter(ImageFilter.UnsharpMask(radius=2.2, percent=85, threshold=1))
    canvas = ImageEnhance.Contrast(canvas).enhance(1.03)
    canvas = ImageEnhance.Color(canvas).enhance(1.04)
    out = f"/home/hatch/workspace/viceatlas-work/repo/public/map-{mode}.webp"
    canvas.save(out, "WEBP", quality=82, method=4)
    print(out, canvas.size, round(os.path.getsize(out) / 1e6, 2), "MB")
