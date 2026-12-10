#!/usr/bin/env python3
"""Turn the renders in out/ into the Buoy page's WebP images (needs cwebp: brew install webp).

    python3 scripts/buoy-renders/export_webp.py

Writes analytics/telemetry/site/static/img/buoy/ta10-<name>.webp at full size and at the smaller
width the page's srcset lists. Alpha is kept, so the images sit on any ground.
"""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[1] / "analytics" / "telemetry" / "site" / "static" / "img" / "buoy"
# render name -> the smaller width the page also serves
SMALL = {"hero": 1000, "layer-cap": 550, "layer-stack": 550, "layer-float-back": 550, "layer-float-front": 550, "layer-pod": 550}


def main() -> None:
    if shutil.which("cwebp") is None:
        sys.exit("cwebp is required: brew install webp")
    SITE.mkdir(parents=True, exist_ok=True)
    for name, small in SMALL.items():
        src = HERE / "out" / f"{name}.png"
        if not src.exists():
            sys.exit(f"missing {src}: run the renders first (see README.md)")
        full, half = SITE / f"ta10-{name}.webp", SITE / f"ta10-{name}-{small}.webp"
        subprocess.run(["cwebp", "-quiet", "-q", "82", "-alpha_q", "90", str(src), "-o", str(full)],
                       check=True)
        subprocess.run(["cwebp", "-quiet", "-q", "80", "-alpha_q", "90", "-resize", str(small), "0",
                        str(src), "-o", str(half)], check=True)
        print(f"{full.name}: {full.stat().st_size // 1024} KB, {half.name}: {half.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
