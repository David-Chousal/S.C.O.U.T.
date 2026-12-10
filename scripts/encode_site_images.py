#!/usr/bin/env python3
"""Encode an AVIF next to every website photograph (JPEG), and smaller width variants of each.

Dev-only. The site serves the committed files and has no runtime dependency.

    python3 scripts/encode_site_images.py             # full-size AVIF (needs avifenc, libavif)
    python3 scripts/encode_site_images.py --variants  # widths + variants.json (ffmpeg, cwebp)

``--variants`` writes ``<name>-<width>.avif`` and ``<name>-<width>.webp`` for each of
``VARIANT_WIDTHS`` narrower than the photograph, and ``variants.json``, which
``telemetry/site/assets.py`` reads to build ``srcset`` (ADR-0021, revamp plan §3.5). AVIF comes
from ffmpeg's SVT-AV1 and WebP from cwebp, both single-threaded so a re-run reproduces the files.

The Home hero sits under a dark scrim, so it is encoded at a lower quality than the reef cards;
both settings were chosen by eye against the JPEG at 1440 px. Encoding is deterministic, so an
unchanged photograph reproduces its committed AVIF byte for byte.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

_IMG = Path(__file__).resolve().parents[1] / "analytics" / "telemetry" / "site" / "static" / "img"
_QUALITY = {"hero.jpg": 34}   # under the scrim; q34 matched the JPEG by eye at 1:1, q30 softened
_DEFAULT_QUALITY = 55
_SPEED = 4                    # slower = smaller at the same quality; deterministic either way


def encode(src: Path) -> Path:
    dest = src.with_suffix(".avif")
    quality = _QUALITY.get(src.name, _DEFAULT_QUALITY)
    subprocess.run(
        ["avifenc", "--speed", str(_SPEED), "-q", str(quality), "--yuv", "420", "--jobs", "1",
         str(src), str(dest)],
        check=True, capture_output=True,
    )
    return dest


VARIANT_WIDTHS = (640, 1024, 1600)
_VARIANT_AVIF_CRF = 38   # SVT-AV1 CRF for the variants: chosen by eye against the full AVIF
_VARIANT_WEBP_Q = 72
_MANIFEST = _IMG / "variants.json"


def _width(src: Path) -> int:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width", "-of", "csv=p=0", str(src)],
                         check=True, capture_output=True, text=True).stdout
    return int(out.strip())


def encode_variants(src: Path) -> list[int]:
    """Write the narrower AVIF and WebP copies of ``src``; return every width it now has."""
    full = _width(src)
    widths = [w for w in VARIANT_WIDTHS if w < full]
    for w in widths:
        stem = src.with_name(f"{src.stem}-{w}")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", f"scale={w}:-2",
                        "-c:v", "libsvtav1", "-crf", str(_VARIANT_AVIF_CRF), "-preset", "6",
                        "-svtav1-params", "lp=1", "-pix_fmt", "yuv420p", "-frames:v", "1",
                        f"{stem}.avif"], check=True, capture_output=True)
        subprocess.run(["cwebp", "-quiet", "-q", str(_VARIANT_WEBP_Q), "-resize", str(w), "0",
                        str(src), "-o", f"{stem}.webp"], check=True, capture_output=True)
    return [*[w for w in widths if _smaller(src, w)], full]


def _smaller(src: Path, width: int) -> bool:
    """Keep a variant only if both its files beat the full-size ones; the hero's full AVIF is
    encoded light for its scrim, so its 1600 px copy came out larger and is dropped."""
    keep = True
    for ext in ("avif", "webp"):
        variant, whole = src.with_name(f"{src.stem}-{width}.{ext}"), src.with_suffix(f".{ext}")
        if whole.exists() and variant.stat().st_size >= whole.stat().st_size:
            keep = False
    if not keep:
        for ext in ("avif", "webp"):
            src.with_name(f"{src.stem}-{width}.{ext}").unlink()
    return keep


def main_variants() -> None:
    for tool in ("ffmpeg", "ffprobe", "cwebp"):
        if shutil.which(tool) is None:
            sys.exit(f"{tool} is required for --variants (brew install ffmpeg webp)")
    manifest = {}
    for src in sorted(_IMG.glob("*.jpg")):
        manifest[src.stem] = encode_variants(src)
        print(f"{src.name}: {manifest[src.stem]}")
    _MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")


def main() -> None:
    if "--variants" in sys.argv[1:]:
        main_variants()
        return
    if shutil.which("avifenc") is None:
        sys.exit("avifenc is required: brew install libavif (or your platform's libavif tools)")
    for src in sorted([*_IMG.glob("*.jpg"), *_IMG.glob("team/*.jpg")]):
        dest = encode(src)
        print(f"{dest.relative_to(_IMG)}: {src.stat().st_size // 1024} KB JPEG "
              f"→ {dest.stat().st_size // 1024} KB AVIF")


if __name__ == "__main__":
    main()
