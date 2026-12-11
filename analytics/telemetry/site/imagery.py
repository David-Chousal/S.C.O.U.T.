"""The site's photographs and their credits.

Two tiers, by design:

1. **Authored atmospheres**: self-contained inline-SVG oceanic scenes (:mod:`assets`). These
   always render, need no network and carry no attribution burden, so a scene or the hero
   falls back to one when its photograph is not placed.
2. **Real photographs**: shown only when the file is placed under ``assets/img/`` *and* its
   ``Photo`` records the photographer. The Ocean Image Bank licence requires crediting each
   photographer; we never fabricate a credit, so a photo appears only once its exact
   attribution is recorded here, and every one is listed on the Credits page (``credits/``,
   ``pages/credits.py``). No credit is laid over a photograph (David, 2026-12-10).
"""

from __future__ import annotations

import html
from dataclasses import dataclass, field
from pathlib import Path


@dataclass(frozen=True)
class Photo:
    """A real photograph's provenance. Absent ``file`` → the authored atmosphere is used."""

    photographer: str = ""
    source: str = "Ocean Image Bank"
    source_url: str = "https://oceanimagebank.theoceanagency.org"
    file: str = ""  # basename under assets/img/, e.g. "reef-01.webp"; empty → not placed yet
    licence: str = "the Ocean Image Bank licence"


@dataclass(frozen=True)
class Reef:
    key: str
    variant: str          # authored-atmosphere variant (assets.reef_atmosphere)
    title: str
    caption: str
    alt: str
    photo: Photo = field(default_factory=Photo)


# The curated set. Titles/captions describe the mood so the authored atmospheres read as
# intentional; when a photo is placed, its alt text + credit take over.
CATALOG: tuple[Reef, ...] = (
    # Home's "The gap" scene. The other nine card photographs left the site with the Home
    # carousel (ADR-0021, 2026-12-10); their masters stay in assets/photos/.
    Reef("coral-detail", "reef", "Coral colony", "Where thermal stress is measured",
         "A vivid soft-coral colony on a tropical reef.",
         Photo(photographer="Cinzia Osele Bismarck", file="coral-detail.jpg")),
)
_BY_KEY = {r.key: r for r in CATALOG}
CATALOG_BY_KEY = _BY_KEY

# The Home hero photograph (wide 2:1). Falls back to the authored atmosphere if absent.
# Since 2026-12-10 (David): a coral branch on empty dark water, so the type sits on the left as
# SpaceX sets it (ADR-0020 §11). Unsplash License: free use, credit given anyway.
HERO = Photo(photographer="Sandy Ravaloniaina", source="Unsplash",
             source_url="https://unsplash.com/photos/white-and-brown-coral-reef-WypxDkRH1Ns",
             file="hero.jpg", licence="the Unsplash License")
HERO_ALT = "A branch of pale coral against dark open water."

# A single bleaching photograph for the Science "Bleaching alert levels" section. Optional:
# if the file is absent the section simply shows the table with no figure.
BLEACHING = Photo(photographer="The Ocean Agency", file="bleaching.jpg")
BLEACHING_ALT = "A field of stark-white bleached staghorn coral on the Great Barrier Reef, 2017."


# Home's full-screen "Where it works" scene (ADR-0021): sunlight through shallow water over
# coral, a 2400 px landscape crop of the same Noemi Merz master as the "Shallow reef" card.
NEARSHORE = Photo(photographer="Noemi Merz", file="shallow-reef-wide.jpg")
NEARSHORE_ALT = "Sunlight through shallow water over a coral reef, with a school of fish above."


# The Buoy page's "Where it goes" scene: a green turtle just under the surface of a shallow reef,
# a 2400 px landscape crop of the Jordan Robins master.
TURTLE = Photo(photographer="Jordan Robins", file="green-turtle-wide.jpg")
TURTLE_ALT = ("A green sea turtle swimming over a shallow coral reef just below the surface, "
              "Great Barrier Reef, Australia.")


# The Science page's opening scene: a coral bommie crowded with fish under bright water, a healthy
# reef at its loudest, the counterpoint to the bleaching photograph further down the page. A 2400 px
# landscape copy of the Gabriel Barathieu master.
CORAL_BOMMIE = Photo(photographer="Gabriel Barathieu", file="coral-bommie-wide.jpg")
CORAL_BOMMIE_ALT = ("A coral bommie covered in hard and soft corals, surrounded by schools of small "
                    "fish in clear blue water.")


# About's opening scene: a split shot at Misool, the surface above and a shallow reef flat below,
# the nearshore water S.C.O.U.T. is built for. A 2400 px copy of the Alex Mustard master.
REEF_FLAT = Photo(photographer="Alex Mustard", file="reef-flat-wide.jpg")
REEF_FLAT_ALT = ("A split view at the water's surface: calm water above, and below it a shallow "
                 "reef flat of table and boulder corals in clear blue water.")

# Two Updates entries carry an image-bank photograph until S.C.O.U.T. has its own (ADR-0021 §5).
# Neither shows the buoy: the ocean surface stands for a radio test, the reef for the project's
# start. 1200 × 800 crops of the Kurt Arrigo and Dani Escayola masters.
OCEAN_SURFACE = Photo(photographer="Kurt Arrigo", file="update-ocean-surface.jpg")
OCEAN_SURFACE_ALT = "Seen from above, a wave breaks into white foam over dark blue water."
RAJA_AMPAT = Photo(photographer="Dani Escayola", file="update-reef.jpg")
RAJA_AMPAT_ALT = ("A reef in Raja Ampat: anemonefish among anemones, with red soft corals and "
                  "fish over blue water behind.")
# Three more Updates entries (2026-12-11), 1200 × 800 crops of image-bank masters already in
# assets/photos. None shows the buoy.
KELP = Photo(photographer="Stefan Andrews", file="update-kelp.jpg")
KELP_ALT = ("A red-and-white sergeant baker fish resting on sand among green and yellow seaweed "
            "on Australia's Great Southern Reef.")
SPONGE = Photo(photographer="Tracey Jennings", file="update-sponge.jpg")
SPONGE_ALT = "Red and pink sponges and soft corals on a reef in the Solomon Islands."
ANTHIAS = Photo(photographer="Renata Romeo", file="update-anthias.jpg")
ANTHIAS_ALT = "A swarm of small orange anthias fish around a coral head in the Red Sea."


def scene_photo(photo: Photo, alt: str, base: str, img_dir: Path | None, *, sizes: str,
                width: int, height: int) -> str:
    """The ``<picture>`` for a scene photograph, or an empty string when the file is not placed
    (a scene then falls back to the authored atmosphere). Its credit is on the Credits page."""
    if not (photo.file and photo.photographer and img_dir and (img_dir / photo.file).exists()):
        return ""
    from . import assets  # local import avoids a cycle at module load
    return assets.picture(
        f'<img src="{base}assets/img/{html.escape(photo.file)}" alt="{html.escape(alt)}" '
        f'loading="lazy" decoding="async" width="{width}" height="{height}">', sizes)


def _photo_available(reef: Reef, img_dir: Path | None) -> bool:
    return bool(
        reef.photo.file and reef.photo.photographer and img_dir and (img_dir / reef.photo.file).exists()
    )


def _hero_available(img_dir: Path | None) -> bool:
    return bool(HERO.file and HERO.photographer and img_dir and (img_dir / HERO.file).exists())


def hero(base: str, img_dir: Path | None = None) -> str:
    """The Home hero's media: the real photo, or the authored scene when it is not placed."""
    from . import assets  # local import avoids a cycle at module load
    if _hero_available(img_dir):
        return assets.picture(
            f'<img src="{base}assets/img/{html.escape(HERO.file)}" alt="{html.escape(HERO_ALT)}" '
            'loading="eager" fetchpriority="high" decoding="async" width="2400" height="1600">'
        )
    return assets.reef_atmosphere("sunlit", 10)


def _bleaching_available(img_dir: Path | None) -> bool:
    return bool(
        BLEACHING.file and BLEACHING.photographer and img_dir and (img_dir / BLEACHING.file).exists()
    )


def bleaching(base: str, img_dir: Path | None = None) -> str:
    """The Science bleaching figure's ``<picture>``.

    An empty string when no photo is placed, so the alert-levels section falls back to just the
    table. The image is same-origin (WebP with a raster fallback), keeping the no-cross-origin
    contract intact.
    """
    if not _bleaching_available(img_dir):
        return ""
    from . import assets  # local import avoids a cycle at module load
    return assets.picture(
        f'<img src="{base}assets/img/{html.escape(BLEACHING.file)}" alt="{html.escape(BLEACHING_ALT)}" '
        'loading="lazy" decoding="async" width="1600" height="1067">',
        assets.SIZES_CONTENT,
    )


def credited(img_dir: Path | None) -> list[tuple[str, str, Photo]]:
    """Every photograph the site shows, in page order: (where it appears, alt text, Photo)."""
    out: list[tuple[str, str, Photo]] = []
    if _hero_available(img_dir):
        out.append(("Home, the opening photograph", HERO_ALT, HERO))
    out += [(f"Home, {r.title.lower()}", r.alt, r.photo) for r in CATALOG if _photo_available(r, img_dir)]
    if img_dir and (img_dir / NEARSHORE.file).exists():
        out.append(("Home, built for the nearshore", NEARSHORE_ALT, NEARSHORE))
    if img_dir and (img_dir / TURTLE.file).exists():
        out.append(("Buoy, where it goes", TURTLE_ALT, TURTLE))
    if img_dir and (img_dir / CORAL_BOMMIE.file).exists():
        out.append(("Science, the opening photograph", CORAL_BOMMIE_ALT, CORAL_BOMMIE))
    if _bleaching_available(img_dir):
        out.append(("Science, what bleaching looks like", BLEACHING_ALT, BLEACHING))
    for where, alt, photo in (("About, the opening photograph", REEF_FLAT_ALT, REEF_FLAT),
                              ("Updates and Home, the radio test", OCEAN_SURFACE_ALT, OCEAN_SURFACE),
                              ("Updates, the project's start", RAJA_AMPAT_ALT, RAJA_AMPAT),
                              ("Updates, the first full bench run", KELP_ALT, KELP),
                              ("Updates, battery power only", SPONGE_ALT, SPONGE),
                              ("Updates, a week underwater", ANTHIAS_ALT, ANTHIAS)):
        if img_dir and (img_dir / photo.file).exists():
            out.append((where, alt, photo))
    return out
