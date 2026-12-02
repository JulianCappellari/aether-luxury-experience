"""Create the 7-chapter editorial animatic from final still images."""
import json
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs/production"
MANIFEST = json.loads((DOCS / "ASSET_MANIFEST.json").read_text(encoding="utf-8"))
ASSETS = {entry["id"]: entry for entry in MANIFEST["assets"]}
SIZE = (1280, 720)
FPS = 25
SHOTS = (
    ("01", "H01", 90),
    ("02", "A01", 54),
    ("02", "A02", 46),
    ("03", "I01", 65),
    ("03", "I03", 50),
    ("04", "L01", 24),
    ("04", "L02", 24),
    ("04", "L03", 24),
    ("04", "L04", 30),
    ("05", "M01", 35),
    ("05", "M03", 35),
    ("06", "D01", 65),
    ("07", "C01", 83),
)


def make_frame(asset_id, target):
    asset = ASSETS[asset_id]
    assert asset["status"] == "FINAL"
    entry = next(item for item in asset["files"] if item["format"] == "WEBP")
    with Image.open(ROOT / entry["path"]) as source:
        photo = ImageOps.contain(source.convert("RGB"), SIZE, Image.Resampling.LANCZOS)
    frame = Image.new("RGB", SIZE, "#171A18")
    frame.paste(photo, ((SIZE[0] - photo.width) // 2, (SIZE[1] - photo.height) // 2))
    frame.save(target, "PNG")


def main():
    out = DOCS / "proofs"
    out.mkdir(exist_ok=True)
    output = out / "editorial-animatic.mp4"
    total_frames = sum(frames for _, _, frames in SHOTS)
    with TemporaryDirectory(prefix="aether-animatic-", dir=out) as temporary:
        folder = Path(temporary)
        timeline = folder / "timeline.ffconcat"
        names = []
        edit = ["ffconcat version 1.0"]
        for index, (_, asset_id, frames) in enumerate(SHOTS):
            name = f"shot-{index:02}.png"
            make_frame(asset_id, folder / name)
            names.append(name)
            edit.extend((f"file '{name}'", f"duration {frames / FPS:.2f}"))
        edit.append(f"file '{names[-1]}'")
        timeline.write_text("\n".join(edit) + "\n", encoding="utf-8")
        run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "1",
             "-i", str(timeline), "-vf", f"fps={FPS}", "-frames:v", str(total_frames),
             "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "21", "-movflags", "+faststart",
             "-an", str(output)], check=True)
    run(["ffmpeg", "-v", "error", "-i", str(output), "-f", "null", "-"], check=True)
    probe = run(["ffprobe", "-v", "error", "-show_entries",
                 "stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames:format=duration,size",
                 "-of", "json", str(output)], check=True, capture_output=True, text=True)
    measured = json.loads(probe.stdout)
    streams = measured["streams"]
    assert len(streams) == 1 and streams[0]["codec_type"] == "video"
    assert streams[0]["nb_frames"] == str(total_frames)
    result = {
        "id": "Q01",
        "path": output.relative_to(ROOT).as_posix(),
        "status": "FINAL",
        "type": "editorial-still-cut-animatic",
        "scope": "production review only",
        "aspectRatio": "16:9",
        "posterAsset": "P01",
        "mobile": None,
        "fallback": "docs/production/proofs/contact-sheet.jpg",
        "license": "Original editorial montage of AETHER ImageGen outputs and D01.",
        "video": measured,
        "shots": [{"chapter": chapter, "asset": asset_id, "frames": frames, "seconds": frames / FPS}
                  for chapter, asset_id, frames in SHOTS],
    }
    (out / "editorial-animatic.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(probe.stdout)


if __name__ == "__main__":
    main()

