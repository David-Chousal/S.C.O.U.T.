"""The site's photographs and their credits.

Two tiers, by design:

1. **Authored atmospheres**: self-contained inline-SVG oceanic scenes (:mod:`assets`). These
   always render, need no network and carry no attribution burden, so a scene or the hero
   falls back to one when its photograph is not placed.
2. **Real photographs**: shown only when the file is placed under ``assets/img/`` *and* its
   ``Photo`` records the photographer. The Ocean Image Bank licence requires crediting each
   photographer; we never fabricate a credit, so a photo appears only once its exact
   attribution is recorded here, and every one is listed on ``assets/credits.html``.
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
    if img_dir and (img_dir / TURTLE.file).exists():
        entries.append(("Buoy, a green turtle over a shallow reef", TURTLE))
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
