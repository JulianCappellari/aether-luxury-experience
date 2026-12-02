"""Export AETHER rasters and verify the media inventory against disk."""
from collections import Counter
from fractions import Fraction
from hashlib import sha256
import json
from pathlib import Path
import xml.etree.ElementTree as ET

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[2]
PRODUCTION = ROOT / "production/aether"
PUBLIC = ROOT / "public/assets/aether"
DOCS = ROOT / "docs/production"
STATES = {"FINAL", "DRAFT", "PLACEHOLDER", "BLOCKED", "NOT_RUN"}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def file_info(path, role):
    suffix = path.suffix.lower()
    content = path.read_bytes()
    assert content, f"Archivo vacío: {path}"
    format_name = suffix[1:].upper().replace("JPG", "JPEG")
    width = height = None
    if suffix in {".jpg", ".webp", ".png"}:
        with Image.open(path) as image:
            width, height = image.size
            assert image.format == format_name, path
            image.verify()
        with Image.open(path) as image:
            image.load()
            assert image.mode == "RGB", path
    elif suffix == ".svg":
        tree = ET.fromstring(content)
        assert tree.tag == "{http://www.w3.org/2000/svg}svg", path
        width, height = int(tree.get("width")), int(tree.get("height"))
        for element in tree.iter():
            assert element.tag.rsplit("}", 1)[-1] not in {"script", "foreignObject", "image"}, path
            assert all(not key.lower().startswith("on") and not key.endswith("href") for key in element.attrib), path
    elif suffix == ".json":
        read_json(path)
    else:
        raise ValueError(f"Formato inesperado: {path}")
    ratio = Fraction(width, height) if width is not None else None
    relative = path.relative_to(ROOT).as_posix()
    return {
        "path": relative,
        "url": "/" + relative.removeprefix("public/") if relative.startswith("public/") else None,
        "role": role,
        "format": format_name,
        "width": width,
        "height": height,
        "aspectRatio": f"{ratio.numerator}:{ratio.denominator}" if ratio else None,
        "bytes": len(content),
        "sha256": sha256(content).hexdigest(),
    }


def resized(source, width, spec):
    assert width <= source.width, f"Ampliación de fuente inesperada: {spec['id']}"
    if spec.get("crop"):
        a, b = spec["crop"]
        return ImageOps.fit(source, (width, width * b // a), Image.Resampling.LANCZOS,
                            centering=tuple(spec["centering"]))
    size = (width, round(source.height * width / source.width))
    return source.resize(size, Image.Resampling.LANCZOS) if size != source.size else source


def build_rasters(spec, path):
    with Image.open(path) as original:
        source = original.convert("RGB")
    widths = list(spec["widths"])
    if spec.get("native", True):
        widths.insert(0, source.width)
    stem = spec["stem"]
    (PUBLIC / stem).parent.mkdir(parents=True, exist_ok=True)
    entries = []
    for index, width in enumerate(dict.fromkeys(widths)):
        output = PUBLIC / (f"{stem}.webp" if index == 0 else f"{stem}-{width}.webp")
        quality = 72 if spec.get("status") == "PLACEHOLDER" else 84
        resized(source, width, spec).save(output, "WEBP", quality=quality, method=6)
        entries.append(file_info(output, "primary" if index == 0 else "responsive"))
    for width in spec.get("jpegs", []):
        output = PUBLIC / f"{stem}-{width}.jpg"
        resized(source, width, spec).save(output, "JPEG", quality=84, optimize=True, progressive=True)
        entries.append(file_info(output, "format fallback"))
    return entries


def assemble():
    assets = {}
    for spec in read_json(PRODUCTION / "asset-spec.json"):
        key = spec["id"]
        status = spec.get("status", "FINAL")
        assert key not in assets and status in STATES, key
        source, files = None, []
        asset_type, generator, license_text = "data", "Original AETHER", "Original del proyecto, sin stock de terceros."
        if spec.get("alias"):
            alias = assets[spec["alias"]]
            source, files = alias["original"], alias["files"]
        elif spec.get("static"):
            files = [file_info(PUBLIC / name, "primary" if i == 0 else "format fallback")
                     for i, name in enumerate(spec["static"])]
            if files[0]["format"] == "SVG":
                asset_type = "vector"
        elif spec.get("source"):
            path = PRODUCTION / "originals" / f"{spec['source']}.png"
            source = file_info(path, "production original")
            if status != "DRAFT":
                files = build_rasters(spec, path)
        if source:
            asset_type, generator = "raster", "OpenAI ImageGen integrado"
            license_text = "Salida de ImageGen sujeta a los términos aplicables de la cuenta."
        if status == "BLOCKED":
            asset_type, generator, license_text = spec["type"], "Pendiente", None
        assert status not in {"FINAL", "PLACEHOLDER"} or files, key
        performance = None
        if files:
            performance = "Cargar a demanda."
            if key in {"H01", "H02"}:
                performance = "Medio LCP previsto. Cargar solo la rama elegida por picture."
        assets[key] = {
            "id": key, "name": spec["title"], "status": status, "type": asset_type,
            "priority": spec["priority"], "chapters": spec["chapter"],
            "focalPoint": spec.get("focal"), "copySafeRect": spec.get("copy"),
            "behavior": spec["behavior"], "mobile": spec.get("mobile"), "poster": spec.get("poster"),
            "fallback": spec["fallback"], "altEs": spec.get("alt"), "dependencies": spec.get("deps", []),
            "source": generator, "license": license_text, "performance": performance,
            "aliasOf": spec.get("alias"), "original": source, "files": files,
        }
    return assets


def verify_contract(assets):
    inventory = {item["path"] for asset in assets.values() for item in asset["files"]}
    actual = {path.relative_to(ROOT).as_posix() for path in PUBLIC.rglob("*") if path.is_file()}
    assert actual == inventory, (sorted(actual - inventory), sorted(inventory - actual))
    used = {asset["original"]["path"] for asset in assets.values() if asset["original"]}
    originals = {path.relative_to(ROOT).as_posix() for path in (PRODUCTION / "originals").glob("*.png")}
    assert used == originals, (used - originals, originals - used)
    for asset in assets.values():
        for ref in asset["dependencies"] + [asset["poster"], asset["mobile"]]:
            assert ref is None or ref in assets, (asset["id"], ref)

    diagram = read_json(PUBLIC / "diagrams/hotspots.json")
    plan = assets["D01"]["files"][0]
    assert diagram["viewBox"] == [0, 0, plan["width"], plan["height"]]
    assert len({item["id"] for item in diagram["hotspots"]}) == len(diagram["hotspots"]) == 5
    for item in diagram["hotspots"]:
        assert item["asset"] in assets and item["thumbnail"] in assets, item
        assert all(abs(pixel - (origin + meters * diagram["pixelsPerMeter"])) < 0.03
                   for pixel, origin, meters in zip(item["point"], diagram["origin"], item["meters"])), item
        assert all(0 < value < span for value, span in zip(item["point"], diagram["viewBox"][2:])), item

    sequence = read_json(PUBLIC / "sequences/light-study.json")
    assert sequence["mode"] == "manual-cut" and sequence["durationMs"] == 0
    assert sequence["default"] in {item["id"] for item in sequence["frames"]}
    for item in sequence["frames"]:
        target = assets[item["asset"]]
        primary = target["files"][0]
        assert target["status"] == "FINAL" and (primary["width"], primary["height"]) == (1672, 941)
        valid = {entry["url"] for entry in target["files"]}
        assert item["src"] in valid and item["full"] in valid, item
    return inventory


def write_manifest(assets, summary):
    document = {"version": 1, "summary": summary, "assets": list(assets.values())}
    (DOCS / "ASSET_MANIFEST.json").write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n",
                                           encoding="utf-8")
    lines = [
        "# AETHER · Asset manifest", "",
        "Rutas desde la raíz del proyecto. El manifiesto JSON adjunto contiene cada rendition, peso exacto, ratio, SHA-256, punto focal, espacio para texto, fallback, comportamiento, dependencia, procedencia, licencia, texto alternativo y URL de integración.",
        "",
        "[Manifiesto JSON](ASSET_MANIFEST.json) · [Registro de ImageGen](IMAGEGEN_LOG.md) · [Guía para Claude Code](CLAUDE_HANDOFF.md)",
        "",
        "FINAL habilita integración editorial. DRAFT conserva una prueba. PLACEHOLDER identifica una previsualización. BLOCKED requiere una capacidad ausente. NOT_RUN indica trabajo sin ejecutar.",
        "",
        "| ID | Capítulos | Recurso | Estado | Archivo principal | Dimensiones | Peso |",
        "|---|---|---|---|---|---:|---:|",
    ]
    for key, asset in assets.items():
        primary = next(iter(asset["files"]), asset["original"])
        if primary:
            dims = f"{primary['width']} × {primary['height']}" if primary["width"] else "—"
            path = f"[{Path(primary['path']).name}](../../{primary['path']})"
            size = f"{primary['bytes'] / 1024:.1f} KiB"
        else:
            dims, path, size = "—", "—", "—"
        lines.append(f"| {key} | {', '.join(asset['chapters'])} | {asset['name']} | {asset['status']} | {path} | {dims} | {size} |")
    lines.extend([
        "",
        f"{summary['publicFiles']} archivos web en total, {summary['publicBytes'] / 1024:.1f} KiB en disco. L02 comparte archivos con H01.",
        "",
        "## Procedencia",
        "",
        "Fotografía sintética generada para AETHER con ImageGen integrado. Los PNG corresponden a la salida original. Los recursos SVG y JSON son originales del proyecto. Los derivados conservan la procedencia de sus fuentes. El paquete no incorpora stock ni fuentes descargadas. [Términos de uso de OpenAI](https://openai.com/policies/terms-of-use/)",
        "",
    ])
    (DOCS / "ASSET_MANIFEST.md").write_text("\n".join(lines), encoding="utf-8")


def main():
    assets = assemble()
    inventory = verify_contract(assets)
    summary = {
        "logicalStatuses": dict(Counter(asset["status"] for asset in assets.values())),
        "publicFiles": len(inventory),
        "publicBytes": sum((ROOT / path).stat().st_size for path in inventory),
        "originalPngs": sum(1 for _ in (PRODUCTION / "originals").glob("*.png")),
    }
    write_manifest(assets, summary)
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    main()

