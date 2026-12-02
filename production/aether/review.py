"""Render contact sheets and crop proofs directly from approved web files."""
import json
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs/production"
PROOFS = DOCS / "proofs"
MANIFEST = json.loads((DOCS / "ASSET_MANIFEST.json").read_text(encoding="utf-8"))
ASSETS = {entry["id"]: entry for entry in MANIFEST["assets"]}
INK = "#171A18"
IVORY = "#F3EBDF"
CHAMPAGNE = "#D0B58A"
MUTED = "#BCB8AC"


def font(name, size):
    folder = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
    path = folder / name
    return ImageFont.truetype(path, size) if path.exists() else ImageFont.load_default(size=size)


def raster(key, fallback=False):
    items = ASSETS[key]["files"]
    entry = next(item for item in items if item["format"] == "WEBP") if fallback else items[0]
    with Image.open(ROOT / entry["path"]) as source:
        return source.convert("RGB")


def place(sheet, key, box, cover=False):
    x, y, width, height = box
    picture = raster(key, fallback=key in {"D01", "D02"})
    size = (width, height)
    if cover:
        picture = ImageOps.fit(picture, size, Image.Resampling.LANCZOS)
    else:
        picture = ImageOps.contain(picture, size, Image.Resampling.LANCZOS)
    offset = (x + (width - picture.width) // 2, y + (height - picture.height) // 2)
    sheet.paste(picture, offset)


def save(image, name):
    output = PROOFS / name
    image.save(output, "JPEG", quality=90, optimize=True, progressive=True)
    with Image.open(output) as proof:
        proof.verify()
    print(f"{name}: {image.width} x {image.height} | {output.stat().st_size} bytes")


def contact_sheet():
    sheet = Image.new("RGB", (1456, 1850), INK)
    draw = ImageDraw.Draw(sheet)
    draw.text((48, 33), "AETHER", fill=IVORY, font=font("georgia.ttf", 55))
    draw.text((53, 109), "BEYOND LIVING   /   VESPER LAKE RESIDENCE", fill=CHAMPAGNE, font=font("segoeui.ttf", 21))
    place(sheet, "H01", (48, 159, 995, 560))
    place(sheet, "H02", (1073, 159, 335, 560))
    draw.text((48, 728), "H01    The Arrival", fill=IVORY, font=font("segoeui.ttf", 19))
    draw.text((1083, 728), "H02    Portrait", fill=IVORY, font=font("segoeui.ttf", 19))
    grid = (
        ("A01", "A02", "A03", "I01"),
        ("I02", "I03", "L01", "L03"),
        ("L04", "M01", "M02", "M03"),
        ("D01", "D02", "C01", "C02"),
    )
    for row, keys in enumerate(grid):
        y = 782 + row * 246
        for column, key in enumerate(keys):
            x = 48 + column * 346
            draw.rectangle((x, y, x + 320, y + 208), fill="#202420")
            place(sheet, key, (x, y, 320, 208))
            title = ASSETS[key]["name"].split(" · ")[0]
            draw.text((x, y + 214), f"{key}    {title}", fill=IVORY, font=font("segoeui.ttf", 16))
    save(sheet, "contact-sheet.jpg")


def moodboard():
    sheet = Image.new("RGB", (1456, 970), IVORY)
    draw = ImageDraw.Draw(sheet)
    draw.text((48, 37), "A line between rock and water", fill=INK, font=font("georgia.ttf", 49))
    draw.text((50, 102), "AETHER   /   ART DIRECTION", fill="#554739", font=font("segoeui.ttf", 19))
    place(sheet, "A03", (48, 159, 850, 453), cover=True)
    place(sheet, "I03", (918, 159, 490, 299), cover=True)
    place(sheet, "L03", (918, 478, 490, 134), cover=True)
    for index, key in enumerate(("M01", "M02", "M03")):
        place(sheet, key, (48 + index * 289, 630, 272, 251), cover=True)
    swatches = (
        ("Obsidiana", INK), ("Caliza", "#CEC0AA"), ("Champagne", CHAMPAGNE),
        ("Marfil", IVORY), ("Bronce", "#8C7053"), ("Pino", "#455148"), ("Lago", "#667574"),
    )
    for index, (name, color) in enumerate(swatches):
        y = 630 + 35 * index
        draw.rectangle((920, y, 1006, y + 24), fill=color, outline="#A79783")
        draw.text((1020, y + 2), f"{name}   {color}", fill=INK, font=font("segoeui.ttf", 17))
    draw.text((48, 908), "CALIZA ESTRATIFICADA     /     NOGAL AHUMADO     /     AGUA Y BRONCE",
              fill="#554739", font=font("segoeui.ttf", 17))
    save(sheet, "moodboard.jpg")


def viewports():
    sheet = Image.new("RGB", (1456, 1440), INK)
    draw = ImageDraw.Draw(sheet)
    draw.text((44, 29), "Apertura y cierre · Prueba de encuadre", fill=IVORY, font=font("georgia.ttf", 35))
    tests = (
        ("H01", (1440, 900), (0.57, 0.50), (44, 127, 880, 550), "H01  ·  1440 x 900"),
        ("C01", (1440, 480), (0.50, 0.50), (44, 840, 880, 293), "C01  ·  1440 x 480"),
        ("H02", (390, 844), (0.54, 0.50), (1004, 127, 263, 569), "H02  ·  390 x 844"),
        ("C02", (390, 844), (0.54, 0.50), (1004, 805, 263, 569), "C02  ·  390 x 844"),
    )
    for key, viewport, alignment, box, label in tests:
        x, y, width, height = box
        framed = ImageOps.fit(raster(key), viewport, Image.Resampling.LANCZOS, centering=alignment)
        thumb = framed.resize((width, height), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x, y))
        draw.text((x, y - 28), label, fill=CHAMPAGNE, font=font("segoeui.ttf", 18))
    draw.text((44, 1164), "Los recortes corresponden a medios, sin interfaz ni texto superpuesto.",
              fill=MUTED, font=font("segoeui.ttf", 19))
    save(sheet, "viewport-proof.jpg")


def light_and_hotspots():
    light = Image.new("RGB", (1372, 846), INK)
    draw = ImageDraw.Draw(light)
    draw.text((28, 17), "Light & Time", fill=IVORY, font=font("georgia.ttf", 36))
    for index, key in enumerate(("L01", "L02", "L03", "L04")):
        x, y = 28 + index % 2 * 669, 82 + index // 2 * 378
        place(light, key, (x, y, 647, 345))
        draw.text((x + 17, y + 345), f"{key}    {ASSETS[key]['name']}", fill=CHAMPAGNE,
                  font=font("segoeui.ttf", 18))
    save(light, "light-study.jpg")

    plan = raster("D01", fallback=True)
    draw = ImageDraw.Draw(plan)
    data = json.loads((ROOT / ASSETS["D03"]["files"][0]["path"]).read_text(encoding="utf-8"))
    for index, item in enumerate(data["hotspots"], 1):
        x, y = item["point"]
        draw.ellipse((x - 12, y - 12, x + 12, y + 12), fill=INK, outline=CHAMPAGNE, width=2)
        draw.text((x, y), str(index), fill=IVORY, font=font("segoeui.ttf", 12), anchor="mm")
    sheet = Image.new("RGB", (1200, 840), INK)
    sheet.paste(plan, (35, 35))
    draw = ImageDraw.Draw(sheet)
    for index, item in enumerate(data["hotspots"], 1):
        key = item["thumbnail"]
        x = 35 + (index - 1) * 230
        place(sheet, key, (x, 694, 180, 120))
        draw.text((x + 4, 815), f"{index}  {item['label']}", fill=IVORY, font=font("segoeui.ttf", 15))
    save(sheet, "hotspots-proof.jpg")


def relative_luminance(rgb):
    channels = [value / 255 for value in rgb]
    linear = [value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4
              for value in channels]
    return sum(value * weight for value, weight in zip(linear, (0.2126, 0.7152, 0.0722)))


def contrast_check():
    ink = (23, 26, 24)
    ivory = (243, 235, 223)
    tests = (
        ("H01", (1440, 900), (0.57, 0.50), ivory, 0.63),
        ("H02", (390, 844), (0.54, 0.50), ink, 0),
        ("C01", (1440, 480), (0.50, 0.50), ivory, 0.30),
        ("C02", (390, 844), (0.54, 0.50), ivory, 0),
    )
    results = []
    for key, viewport, alignment, color, opacity in tests:
        framed = ImageOps.fit(raster(key), viewport, Image.Resampling.LANCZOS, centering=alignment)
        x, y, width, height = ASSETS[key]["copySafeRect"]
        rect = (round(x * framed.width), round(y * framed.height),
                round((x + width) * framed.width), round((y + height) * framed.height))
        foreground = relative_luminance(color)
        minimum = float("inf")
        for pixel in framed.crop(rect).get_flattened_data():
            blended = [component * (1 - opacity) + tint * opacity for component, tint in zip(pixel, ink)]
            background = relative_luminance(blended)
            ratio = (max(foreground, background) + 0.05) / (min(foreground, background) + 0.05)
            minimum = min(minimum, ratio)
        assert minimum >= 4.5, (key, minimum)
        results.append({"asset": key, "viewport": viewport, "cropAlignment": alignment, "rect": rect,
                        "foregroundRgb": color, "scrimRgb": ink, "scrimOpacity": opacity,
                        "minimumContrastRatio": round(minimum, 2)})
    (PROOFS / "contrast-check.json").write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    PROOFS.mkdir(exist_ok=True)
    contact_sheet()
    moodboard()
    viewports()
    light_and_hotspots()
    contrast_check()

