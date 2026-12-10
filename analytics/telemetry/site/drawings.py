"""Engineering drawings shared between the home and technology pages.

John Ryan Myrdal's mechanical CAD drawings — PNGs live in ``static/img/mechanical/`` (rendered
from ``mechanical/cad/*.pdf``, grayscale, 150 DPI, via PyMuPDF). Filenames keep the drawings' own
``floatation`` spelling; the captions use the correct ``Flotation``. The Rev A electrical
schematic card was removed on 2026-12-10 (David); the schematic stays in ``hardware/schematics/``.

**Updated 2026-10-28.** The gallery now shows John's DFM Assembly 3/4 drawings of the printed
floats (Float A, Float B), the electronics housing and its cap, copied from
``mechanical/cad/floatation/`` and ``mechanical/cad/electronics-housing/``. They replace the five
bolted-wedge v4/v5 sheets (wedge, wedge cap, wedge bottom, chassis, chassis cap), whose PNGs stay
in ``static/img/mechanical/`` but are no longer linked.
"""

from __future__ import annotations

from . import components as c

# (file, caption). Order: the two printed floats, the electronics housing and its cap, then the sensor
# housing. Sheets are size B (11 x 17 in) at 150 DPI, 1650 x 2550 px; the turbidity sheet is still the
# older 1275 x 1650 render.
DRAWINGS = (
    ("float-a.png", "Float A"),
    ("float-b.png", "Float B"),
    ("electronics-housing.png", "Electronics housing"),
    ("electronics-housing-cap.png", "Electronics housing cap"),
    ("turbidity-sensor.png", "Turbidity sensor housing"),
)
SIZES = {"turbidity-sensor.png": (1275, 1650)}
DEFAULT_SIZE = (1650, 2550)


def gallery(base: str, *, eyebrow: str, heading: str, sub: str) -> str:
    """A carousel of the engineering drawings, framed like prints; each links to the full image.

    Pages that show it must load ``assets/js/carousel.js`` for the arrows, dots and autoplay."""
    figs = "".join(
        '<figure class="drawing reveal">'
        f'<a href="{base}assets/img/mechanical/{file}" aria-label="{caption}, full drawing">'
        f'<img src="{base}assets/img/mechanical/{file}" width="{SIZES.get(file, DEFAULT_SIZE)[0]}" '
        f'height="{SIZES.get(file, DEFAULT_SIZE)[1]}" '
        f'loading="lazy" decoding="async" alt="Engineering drawing, {caption}"></a>'
        f"<figcaption>{caption}</figcaption></figure>"
        for file, caption in DRAWINGS
    )
    return (
        '<div class="drawings">'
        f'<div class="drawings-head reveal"><p class="eyebrow">{eyebrow}</p>'
        f"<h3>{heading}</h3>"
        f'<p class="drawings-sub">{sub}</p></div>'
        + c.carousel(figs, label="Printed part drawings", cls="carousel-drawings")
        + "</div>"
    )
