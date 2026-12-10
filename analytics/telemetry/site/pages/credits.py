"""Credits — every photograph's photographer and licence, and what else the site is made from.

No credit is laid over a photograph (David, 2026-12-10): each one is here instead, linked from
every page's footer. The Ocean Image Bank licence asks for each photographer to be credited; the
Unsplash License does not, and we credit them anyway.
"""

from __future__ import annotations

import html

from .. import assets, components as c, imagery
from ..context import SiteContext
from ..layout import REPO_URL

TITLE = "Credits · S.C.O.U.T."
DESCRIPTION = ("The photographers, data, software and type behind the S.C.O.U.T. site, and the "
               "licences they are used under.")

_THUMB_SIZES = "(min-width:1088px) 320px, (min-width:640px) 45vw, 100vw"


def _photo(where: str, alt: str, photo: imagery.Photo, base: str) -> str:
    img = assets.picture(
        f'<img src="{base}assets/img/{html.escape(photo.file)}" alt="{html.escape(alt)}" '
        'loading="lazy" decoding="async" width="2400" height="1600">', _THUMB_SIZES)
    return (
        '<figure class="credit reveal">'
        f'<div class="credit-media">{img}</div>'
        f'<figcaption class="stack-3"><p class="eyebrow">{html.escape(where)}</p>'
        f'<p><b>{html.escape(photo.photographer)}</b></p>'
        f'<p class="subtle"><a href="{photo.source_url}">{html.escape(photo.source)}</a>, '
        f"{html.escape(photo.licence)}</p></figcaption></figure>"
    )


def _rows(rows: list[tuple[str, str]]) -> str:
    return '<dl class="spec spec-tight">' + "".join(
        f'<div class="spec-row"><dt>{k}</dt><dd>{v}</dd></div>' for k, v in rows) + "</dl>"


def body(ctx: SiteContext) -> str:
    photos = "".join(_photo(w, a, p, ctx.base) for w, a, p in imagery.credited(ctx.img_dir))
    made = _rows([
        ("Buoy renders", "Test Assembly 10, rendered with three.js from John Ryan Myrdal's CAD "
                         "(exported 2026-11-13)"),
        ("Drawings", "John Ryan Myrdal's mechanical drawings"),
        ("Thermal-stress data", 'NOAA <a href="https://coralreefwatch.noaa.gov/">Coral Reef Watch</a>'),
        ("3D", '<a href="https://threejs.org/">three.js</a>, MIT License'),
        ("Type", f'DM Sans and JetBrains Mono, SIL Open Font License 1.1 '
                 f'(<a href="{ctx.base}assets/fonts/OFL.txt">licence</a>)'),
        ("Code", f'The site and everything in it, <a href="{REPO_URL}">MIT License</a>'),
    ])
    return (
        c.page_header("Credits", "Credits",
                      "The photographers whose work is on this site, and what else it is made from.")
        + c.section(
            c.head_block("Photography", "Photographs",
                         "Free reef photography from the Ocean Image Bank (The Ocean Agency) and "
                         "Unsplash, used for ocean conservation and education.")
            + f'<div class="credit-grid stack-7">{photos}</div>',
            sid="photographs")
        + c.section(c.head_block("Everything else", "Made from") + f'<div class="stack-6">{made}</div>',
                    cls="section-sm", sid="made")
    )
