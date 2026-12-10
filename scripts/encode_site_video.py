#!/usr/bin/env python3
"""Encode a looping, silent website video from a source clip (ADR-0021 §1, revamp plan §3.5).

Dev-only: needs ffmpeg with libsvtav1 and libx264 (``brew install ffmpeg``). Writes, under
``analytics/telemetry/site/static/video/``:

    <name>.webm          AV1, for browsers that decode it
    <name>.mp4           H.264, the fallback every browser plays
    <name>-poster.webp   the first frame, shown before play and under reduced motion

    python3 scripts/encode_site_video.py SOURCE NAME [--start S] [--seconds N] [--width W]

Audio is dropped. Each file must land under ``BUDGET_BYTES``: the CRF steps up until it does,
and the script fails rather than ship a heavier loop.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

_OUT = Path(__file__).resolve().parents[1] / "analytics" / "telemetry" / "site" / "static" / "video"
BUDGET_BYTES = 2_500_000          # one loop, per format (ADR-0021 §1)
POSTER_BUDGET_BYTES = 60_000      # revamp plan §3.5
_AV1_CRFS = (38, 42, 46, 50)
_H264_CRFS = (26, 29, 32, 35)


def _run(args: list[str]) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True, capture_output=True)


def _clip(src: Path, start: float, seconds: float, width: int) -> list[str]:
    return ["-ss", str(start), "-t", str(seconds), "-i", str(src), "-an",
            "-vf", f"scale={width}:-2,fps=24", "-pix_fmt", "yuv420p"]


def _under_budget(make, crfs: tuple[int, ...], dest: Path) -> int:
    for crf in crfs:
        make(crf)
        if dest.stat().st_size <= BUDGET_BYTES:
            return crf
    dest.unlink()
    sys.exit(f"{dest.name} stays over {BUDGET_BYTES} bytes at CRF {crfs[-1]}: "
             "shorten the clip or lower --width")


def encode(src: Path, name: str, *, start: float, seconds: float, width: int,
           out: Path = _OUT) -> None:
    out.mkdir(parents=True, exist_ok=True)
    clip = _clip(src, start, seconds, width)
    webm, mp4 = out / f"{name}.webm", out / f"{name}.mp4"
    av1 = _under_budget(lambda crf: _run([*clip, "-c:v", "libsvtav1", "-crf", str(crf),
                                          "-preset", "6", "-svtav1-params", "lp=1", str(webm)]),
                        _AV1_CRFS, webm)
    h264 = _under_budget(lambda crf: _run([*clip, "-c:v", "libx264", "-crf", str(crf),
                                           "-preset", "slow", "-profile:v", "high",
                                           "-movflags", "+faststart", "-threads", "1", str(mp4)]),
                         _H264_CRFS, mp4)
    # <video poster> takes one URL, so the poster is a single WebP (every current browser
    # decodes it); the JPEG frame is only an intermediate.
    frame, poster = out / f"{name}-frame.jpg", out / f"{name}-poster.webp"
    _run(["-ss", str(start), "-i", str(src), "-frames:v", "1", "-vf", f"scale={width}:-2",
          "-q:v", "3", str(frame)])
    subprocess.run(["cwebp", "-quiet", "-q", "70", str(frame), "-o", str(poster)],
                   check=True, capture_output=True)
    frame.unlink()
    for path in (webm, mp4, poster):
        print(f"{path.name}: {path.stat().st_size // 1024} KB")
    print(f"AV1 CRF {av1}, H.264 CRF {h264}")
    if poster.stat().st_size > POSTER_BUDGET_BYTES:
        sys.exit(f"{poster.name} is over {POSTER_BUDGET_BYTES} bytes")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("source", type=Path)
    parser.add_argument("name", help="kebab-case output name, e.g. reef-surface")
    parser.add_argument("--start", type=float, default=0.0)
    parser.add_argument("--seconds", type=float, default=10.0)
    parser.add_argument("--width", type=int, default=1600)
    parser.add_argument("--out", type=Path, default=_OUT, help="output folder (default: the site)")
    args = parser.parse_args()
    for tool in ("ffmpeg", "cwebp"):
        if shutil.which(tool) is None:
            sys.exit(f"{tool} is required (brew install ffmpeg webp)")
    if not args.source.exists():
        sys.exit(f"no such source clip: {args.source}")
    encode(args.source, args.name, start=args.start, seconds=args.seconds, width=args.width,
           out=args.out)


if __name__ == "__main__":
    main()
