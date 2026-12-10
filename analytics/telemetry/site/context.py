"""What every authored page is built with: the asset base path and the build's options.

The site carries no buoy data (ADR-0020 §9): readings and status live in the team console.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class SiteContext:
    base: str
    fonts_present: bool
    img_dir: Path | None
    ribbon: str | None        # site-wide sample-data ribbon text (or None)
    banner: str | None        # analytics banner text (or None)
