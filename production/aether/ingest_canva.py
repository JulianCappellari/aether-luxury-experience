"""Ingest approved Canva-generated stills (P-20261201-008).

Inputs  : production/aether/incoming/*.png (exported from the user's Canva at 1680 px).
Outputs : production/aether/originals/<ID>.png, public WebP renditions (full + 960),
          and FINAL entries appended to docs/production/ASSET_MANIFEST.json.
Re-runnable: existing entries with the same id are replaced.
"""
import hashlib
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / 'docs/production/ASSET_MANIFEST.json'
PUB = ROOT / 'public/assets/aether/architecture'

STILLS = [
    {
        'id': 'N01', 'src': 'north-arrival-canva-mirrored.png', 'slug': 'north-arrival',
        'name': 'North Arrival', 'focal': [0.55, 0.55], 'chapters': ['interlude'],
        'altEs': 'Llegada por el norte: muro de caliza con la puerta de entrada, volumen de nogal y un sendero de piedra que baja entre rocas al atardecer, con el lago y las montañas detrás.',
        'note': 'Generado con Canva AI (generate-image) usando H01 y A01 como referencia; espejado horizontalmente para respetar la orientación (desde el norte, la suite de nogal queda al oeste = derecha).',
    },
    {
        'id': 'N02', 'src': 'aerial-blue-hour-canva.png', 'slug': 'aerial-blue-hour',
        'name': 'Aerial · Blue Hour', 'focal': [0.55, 0.45], 'chapters': ['06'],
        'altEs': 'Vista aérea en hora azul: la losa de caliza, el pabellón de vidrio iluminado entre la suite de nogal y el muro de caliza, la terraza y la piscina sobre la roca del lago.',
        'note': 'Generado con Canva AI (generate-image) usando H01 y A01 como referencia; recortado a 1680×944.',
    },
]


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def file_entry(p: Path, role: str, w: int, h: int, fmt: str, url: bool = True) -> dict:
    rel = p.relative_to(ROOT).as_posix()
    return {
        'path': rel,
        'url': '/' + rel.removeprefix('public/') if url else None,
        'role': role, 'format': fmt, 'width': w, 'height': h,
        'aspectRatio': f'{w}:{h}', 'bytes': p.stat().st_size, 'sha256': sha(p),
    }


def main() -> None:
    m = json.loads(MANIFEST.read_text(encoding='utf-8'))
    before = list(m['assets'])
    for s in STILLS:
        im = Image.open(ROOT / 'production/aether/incoming' / s['src']).convert('RGB')
        im = im.crop((0, 0, 1680, 944))
        orig = ROOT / 'production/aether/originals' / f"{s['id']}.png"
        im.save(orig, optimize=True)
        full = PUB / f"{s['slug']}.webp"
        small = PUB / f"{s['slug']}-960.webp"
        im.save(full, 'WEBP', quality=82, method=6)
        im.resize((960, 539), Image.LANCZOS).save(small, 'WEBP', quality=80, method=6)
        entry = {
            'id': s['id'], 'name': s['name'], 'status': 'FINAL', 'type': 'raster', 'priority': 'P4',
            'chapters': s['chapters'], 'focalPoint': s['focal'], 'copySafeRect': None,
            'behavior': s['note'], 'mobile': None, 'poster': None, 'fallback': 'A03',
            'altEs': s['altEs'], 'dependencies': ['H01', 'A01'],
            'source': 'Canva AI (generate-image), cuenta del usuario',
            'license': 'Salida de Canva AI sujeta a los términos aplicables de la cuenta.',
            'performance': 'Cargar a demanda.', 'aliasOf': None,
            'original': {**file_entry(orig, 'production original', 1680, 944, 'PNG', url=False)},
            'files': [file_entry(full, 'primary', 1680, 944, 'WEBP'), file_entry(small, 'responsive', 960, 539, 'WEBP')],
        }
        m['assets'] = [a for a in m['assets'] if a['id'] != s['id']] + [entry]
        print(s['id'], full.stat().st_size, small.stat().st_size)
    # Adjust Codex's summary by the delta of the entries added here (do not recompute:
    # its counting rules for public files differ from a naive sum).
    added = [a for a in m['assets'] if a['id'] in {s['id'] for s in STILLS}]
    prev = [a for a in before if a['id'] in {s['id'] for s in STILLS}]
    sm = m['summary']
    sm['logicalStatuses']['FINAL'] += len(added) - len(prev)
    sm['publicFiles'] += sum(len(a['files']) for a in added) - sum(len(a['files']) for a in prev)
    sm['publicBytes'] += sum(f['bytes'] for a in added for f in a['files']) - sum(f['bytes'] for a in prev for f in a['files'])
    sm['originalPngs'] += len(added) - len(prev)
    MANIFEST.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
