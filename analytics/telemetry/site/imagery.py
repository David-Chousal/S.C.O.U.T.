"""Reef imagery catalog + pill-card rendering.

Two tiers, by design:

1. **Authored atmospheres** — self-contained inline-SVG oceanic scenes (:mod:`assets`). These
   always render, need no network and carry no attribution burden. They are the reliable
   baseline the site ships with.
2. **Real photographs** — when a curated image is placed at ``assets/img/<key>.<ext>`` *and*
   the catalog entry carries a verified ``credit``, the pill uses the photo and shows the
   required credit. The Ocean Image Bank licence requires crediting each photographer; we never
   fabricate a credit, so a photo appears only once its exact attribution is recorded here.

Drop a file + fill in ``credit`` to promote any card from authored to photographic — no other
change needed.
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
    Reef("shallow-reef", "sunlit", "Shallow reef", "Sunlit nearshore water, S.C.O.U.T.'s habitat",
         "A sunlit shallow coral reef, Raja Ampat, Indonesia.",
         Photo(photographer="Noemi Merz", file="shallow-reef.jpg")),
    Reef("coral-detail", "reef", "Coral colony", "Where thermal stress is measured",
         "A vivid soft-coral colony on a tropical reef.",
         Photo(photographer="Cinzia Osele Bismarck", file="coral-detail.jpg")),
    Reef("kelp-column", "kelp", "Water column", "Turbidity and light through the column",
         "A kelp forest on the Great Southern Reef, Australia.",
         Photo(photographer="Stefan Andrews", file="kelp-column.jpg")),
    Reef("open-water", "abyss", "Open water", "The open ocean beyond the shelf",
         "The open ocean surface from below.",
         Photo(photographer="Kurt Arrigo", file="open-water.jpg")),
    Reef("reef-flat", "sunlit", "Shallow reef flat", "Corals just beneath the surface",
         "A shallow coral reef flat just below the surface, Misool, Indonesia.",
         Photo(photographer="Alex Mustard", file="reef-flat.jpg")),
    Reef("green-turtle", "sunlit", "Green turtle", "A grazer over the shallow reef",
         "A green sea turtle gliding over a shallow reef, Great Barrier Reef, Australia.",
         Photo(photographer="Jordan Robins", file="green-turtle.jpg")),
    Reef("sponge-garden", "reef", "Sponge garden", "Elephant-ear sponges, Solomon Islands",
         "Magenta elephant-ear sponges on a reef, Solomon Islands.",
         Photo(photographer="Tracey Jennings", file="sponge-garden.jpg")),
    Reef("coral-bommie", "reef", "Coral bommie", "A reef outcrop alive with fish",
         "A coral bommie swarming with reef fish, Mayotte.",
         Photo(photographer="Gabriel Barathieu", file="coral-bommie.jpg")),
    Reef("anthias-swarm", "reef", "Anthias swarm", "Reef fish over the coral, Red Sea",
         "A cloud of orange anthias over a coral outcrop, Red Sea.",
         Photo(photographer="Renata Romeo", file="anthias-swarm.jpg")),
    Reef("anemonefish", "reef", "Anemonefish", "A clownfish in its host anemone",
         "A clownfish in its host anemone on a reef, Raja Ampat, Indonesia.",
         Photo(photographer="Dani Escayola", file="anemonefish.jpg")),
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


def scene_photo(photo: Photo, alt: str, base: str, img_dir: Path | None, *, sizes: str,
                width: int, height: int) -> tuple[str, str]:
    """``(media_html, credit_html)`` for a scene photograph, or two empty strings when the file
    is not placed (a scene then falls back to the authored atmosphere)."""
    if not (photo.file and photo.photographer and img_dir and (img_dir / photo.file).exists()):
        return "", ""
    from . import assets  # local import avoids a cycle at module load
    media = assets.picture(
        f'<img src="{base}assets/img/{html.escape(photo.file)}" alt="{html.escape(alt)}" '
        f'loading="lazy" decoding="async" width="{width}" height="{height}">', sizes)
    credit = (f'<p class="pill-credit">{html.escape(photo.photographer)} / '
              f'<a href="{photo.source_url}">{html.escape(photo.source)}</a></p>')
    return media, credit


def _photo_available(reef: Reef, img_dir: Path | None) -> bool:
    return bool(
        reef.photo.file and reef.photo.photographer and img_dir and (img_dir / reef.photo.file).exists()
    )


def pill(key: str, base: str, *, uid: int, img_dir: Path | None = None, wide: bool = False,
         defer: bool = False) -> str:
    """Render one pill card — a real photo when placed + credited, else the authored scene.
    ``defer`` holds the photograph back until carousel.js loads it (carousel slides only)."""
    reef = _BY_KEY[key]
    wide_cls = " wide" if wide else ""
    from . import assets  # local import avoids a cycle at module load
    if _photo_available(reef, img_dir):
        wrap = assets.deferred_picture if defer else assets.picture
        media = wrap(
            f'<img src="{base}assets/img/{html.escape(reef.photo.file)}" '
            f'alt="{html.escape(reef.alt)}" loading="lazy" decoding="async" '
            'width="600" height="800">',
            assets.SIZES_SLIDE,
        )
        credit = (
            f'<p class="pill-credit">{html.escape(reef.photo.photographer)} / '
            f'<a href="{reef.photo.source_url}">{html.escape(reef.photo.source)}</a></p>'
        )
    else:
        media = assets.reef_atmosphere(reef.variant, uid)
        credit = ""
    return (
        f'<figure class="pill{wide_cls} reveal">{media}<div class="pill-scrim"></div>{credit}'
        f'<figcaption class="pill-cap"><b>{html.escape(reef.title)}</b>'
        f'<span>{html.escape(reef.caption)}</span></figcaption></figure>'
    )


def _hero_available(img_dir: Path | None) -> bool:
    return bool(HERO.file and HERO.photographer and img_dir and (img_dir / HERO.file).exists())


def hero(base: str, img_dir: Path | None = None) -> tuple[str, str]:
    """Return ``(media_html, credit_html)`` for the Home hero — real photo or authored scene."""
    from . import assets  # local import avoids a cycle at module load
    if _hero_available(img_dir):
        media = assets.picture(
            f'<img src="{base}assets/img/{html.escape(HERO.file)}" alt="{html.escape(HERO_ALT)}" '
            'loading="eager" fetchpriority="high" decoding="async" width="2400" height="1600">'
        )
        credit = (
            f'<p class="pill-credit">{html.escape(HERO.photographer)} / '
            f'<a href="{HERO.source_url}">{html.escape(HERO.source)}</a></p>'
        )
        return media, credit
    return assets.reef_atmosphere("sunlit", 10), ""


def _bleaching_available(img_dir: Path | None) -> bool:
    return bool(
        BLEACHING.file and BLEACHING.photographer and img_dir and (img_dir / BLEACHING.file).exists()
    )


def bleaching(base: str, img_dir: Path | None = None) -> tuple[str, str]:
    """Return ``(media_html, credit_html)`` for the Science bleaching figure.

    Empty strings when no photo is placed, so the alert-levels section falls back to just the
    table. The image is same-origin (WebP with a raster fallback), keeping the no-cross-origin
    contract intact.
    """
    if not _bleaching_available(img_dir):
        return "", ""
    from . import assets  # local import avoids a cycle at module load
    media = assets.picture(
        f'<img src="{base}assets/img/{html.escape(BLEACHING.file)}" alt="{html.escape(BLEACHING_ALT)}" '
        'loading="lazy" decoding="async" width="1600" height="1067">',
        assets.SIZES_CONTENT,
    )
    credit = (
        f'<p class="pill-credit">{html.escape(BLEACHING.photographer)} / '
        f'<a href="{BLEACHING.source_url}">{html.escape(BLEACHING.source)}</a></p>'
    )
    return media, credit


def credits_page_body(img_dir: Path | None) -> str:
    """Body HTML for assets/credits.html — lists real-photo attributions + the authored note."""
    entries: list[tuple[str, Photo]] = []
    if _hero_available(img_dir):
        entries.append(("Home hero, coral branch", HERO))
    if _bleaching_available(img_dir):
        entries.append(("Science, bleached staghorn coral", BLEACHING))
    if img_dir and (img_dir / NEARSHORE.file).exists():
        entries.append(("Home, sunlight over a shallow reef", NEARSHORE))
    entries += [(r.title, r.photo) for r in CATALOG if _photo_available(r, img_dir)]
    rows = ""
    if entries:
        rows = "<ul class='prose'>" + "".join(
            f'<li><strong>{html.escape(label)}</strong> by '
            f'{html.escape(photo.photographer)} / '
            f'<a href="{photo.source_url}">{html.escape(photo.source)}</a>, '
            f'used under {html.escape(photo.licence)}.</li>'
            for label, photo in entries
        ) + "</ul>"
    authored_note = (
        "<p>Any reef scene not individually credited above is an <em>authored illustration</em> "
        "generated by the site rather than a photograph, and needs no attribution.</p>"
        '<h2 class="stack-6">Typography</h2>'
        "<p>Set in <strong>DM Sans</strong> (Colophon Foundry and Indian Type Foundry), "
        "self-hosted under the SIL Open Font License 1.1. See "
        "<a href=\"fonts/OFL.txt\">fonts/OFL.txt</a>.</p>"
    )
    return (
        '<section class="section"><div class="wrap narrow prose">'
        '<p class="eyebrow">Attribution</p><h1>Image credits</h1>'
        "<p class=\"lead\">S.C.O.U.T. uses free reef photography from the Ocean Image Bank "
        "(The Ocean Agency) under its licence, which requires crediting each photographer, and "
        "from Unsplash under the Unsplash License, whose photographers we credit too. "
        "Photographs are used for ocean conservation and education.</p>"
        f"{rows}{authored_note}"
        '<p><a href="../">← Back to S.C.O.U.T.</a></p>'
        "</div></section>"
    )
