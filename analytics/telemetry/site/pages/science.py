"""Science — how S.C.O.U.T. reads a reef: heat stress, and the reef's sound (ADR-0021, plan step 4).

Scenes, after the Buoy page: a full-screen reef; degree heating weeks as the page's one
interactive, on NOAA Coral Reef Watch's method with illustrative numbers (the site shows no buoy
data, ADR-0020 §9); what bleaching looks like; what the buoy hears, drawn from a real recording;
how the buoy's summary was checked against the full analysis; what the data cannot tell you yet;
the references. Everything else is in the methodology documents, linked as "The full method".
"""

from __future__ import annotations

import csv
import math
from pathlib import Path

from .. import assets, components as c, imagery
from ..context import SiteContext
from ..layout import CONSOLE_URL

TITLE = "Science · S.C.O.U.T."
DESCRIPTION = (
    "How S.C.O.U.T. reads a reef: NOAA Coral Reef Watch degree heating weeks and bleaching alert "
    "levels, and a 14-byte summary of the reef's sound, checked against the full bioacoustic "
    "analysis of a published reef recording."
)

_REPO = "https://github.com/David-Chousal/S.C.O.U.T."
_DOC_ACOUSTIC = f"{_REPO}/blob/main/docs/analysis/coral-bioacoustic-methodology.md"
_DOC_ENV = f"{_REPO}/blob/main/docs/analysis/telemetry-methodology.md"
_DOC_VALIDATION = f"{_REPO}/blob/main/docs/analysis/acoustic-summary-validation-results.csv"
_VALIDATION_CSV = Path(__file__).resolve().parents[4] / "docs/analysis/acoustic-summary-validation-results.csv"

# NOAA Coral Reef Watch bleaching alert levels (Skirving et al. 2020): (level, DHW from, meaning,
# colour token). Warning and above need a HotSpot of at least 1 °C; DHW sets the level above that.
ALERT_LEVELS = (
    ("Bleaching Warning", 0, "Risk of possible bleaching", "alert-warning"),
    ("Alert Level 1", 4, "Risk of reef-wide bleaching", "alert-alert1"),
    ("Alert Level 2", 8, "Reef-wide bleaching; heat-sensitive corals die", "alert-alert2"),
    ("Alert Level 3", 12, "Risk of multi-species mortality", "alert-alert3"),
    ("Alert Level 4", 16, "Severe mortality, over half of corals", "alert-alert4"),
    ("Alert Level 5", 20, "Near-complete mortality, over 80% of corals", "alert-alert5"),
)
NO_STRESS = ("No Stress", "At or below the warmest month's normal", "alert-nostress")
WATCH = ("Bleaching Watch", "Warm, not yet stressful", "alert-watch")
# The interactive's starting point, also what a reader without JavaScript sees.
DEFAULT_HOTSPOT_C, DEFAULT_WEEKS = 1.5, 6
DHW_SCALE_MAX = 24        # the tier strip runs 0–24 °C-weeks; past it, Level 5 continues


def degree_heating_weeks(hotspot_c: float, weeks: int) -> float:
    """DHW for a steady HotSpot held for ``weeks`` (within NOAA's 12-week window): only HotSpots of
    1 °C or more count, so a smaller one accumulates nothing."""
    return round(hotspot_c * min(weeks, 12), 1) if hotspot_c >= 1 else 0.0


def alert_level(hotspot_c: float, dhw: float) -> tuple[str, str, str]:
    """(level, meaning, colour token), by NOAA's rules."""
    if hotspot_c <= 0:
        return NO_STRESS
    if hotspot_c < 1:
        return WATCH
    level = max((a for a in ALERT_LEVELS if dhw >= a[1]), key=lambda a: a[1])
    return level[0], level[2], level[3]


# The bands the buoy measures (facts.md; firmware/src/config.h) and where their edges fall on the
# spectrogram, as a fraction of its height from the top (scripts/render_site_spectrogram.py
# prints these; 50 Hz to 11 kHz on a log axis).
BANDS = (
    ("Reef life", "1–8 kHz", "Snapping shrimp, grazing fish", 0.059, 0.4446),
    ("Fish choruses", "200 Hz–1 kHz", "Calls and choruses, some engine noise", 0.4446, 0.743),
    ("Boats", "below 200 Hz", "Engines and swell", 0.743, 1.0),
)
# What the buoy sends instead of the audio: the 14-byte acoustic summary (facts.md).
SUMMARY_BYTES = (
    ("8 B", "Four sound levels: each band and the whole"),
    ("2 B", "NDSI, the balance of reef life to boat noise"),
    ("2 B", "Snaps, a count of snapping-shrimp clicks"),
    ("2 B", "Clipped samples, a recording-quality check"),
)

_REFS = (
    ("Skirving, W. et al. (2020). CoralTemp and the Coral Reef Watch coral bleaching heat stress "
     "product suite v3.1. <em>Remote Sensing</em> 12(23), 3856.", "https://doi.org/10.3390/rs12233856"),
    ("Liu, G. et al. (2014). Reef-scale thermal stress monitoring of coral ecosystems. "
     "<em>Remote Sensing</em> 6(11).", "https://doi.org/10.3390/rs61111579"),
    ("Lin, T.-H. et al. (2021). Exploring coral reef biodiversity via underwater soundscapes. "
     "<em>Biological Conservation</em> 253, 108901.", "https://doi.org/10.1016/j.biocon.2020.108901"),
    ("Bertucci, F. et al. (2016). Acoustic indices provide information on the status of coral "
     "reefs. <em>Scientific Reports</em> 6, 33326.", "https://doi.org/10.1038/srep33326"),
    ("Kasten, E. P. et al. (2012). The remote environmental assessment laboratory's acoustic "
     "library (NDSI). <em>Ecological Informatics</em> 12.", ""),
    ("Hamed, K. H. &amp; Rao, A. R. (1998). A modified Mann-Kendall trend test for autocorrelated "
     "data. <em>Journal of Hydrology</em> 204(1–4).", "https://doi.org/10.1016/S0022-1694(97)00125-X"),
)

_LIMITS = (
    ("Day and night", "Satellites use night-time temperatures; a shallow buoy sees the afternoon "
                      "warmth too, so its daily mean can run slightly high."),
    ("Gaps", "Missing days add nothing to degree heating weeks, so gaps bias it low; every day's "
             "coverage is reported."),
    ("The baseline", "Everything rests on the reef's warmest normal month, read from NOAA for the "
                     "deployment site."),
    ("Turbidity", "Uncalibrated, so it marks unusual events rather than measuring clarity."),
    ("Sound", "The indices track change at one reef; they are not an absolute measure of "
              "biodiversity, and S.C.O.U.T. has not yet recorded its own."),
)


# -- the scenes -----------------------------------------------------------------------------------
def _hero(ctx: SiteContext) -> str:
    media = imagery.scene_photo(imagery.CORAL_BOMMIE, imagery.CORAL_BOMMIE_ALT, ctx.base,
                                ctx.img_dir, sizes=assets.SIZES_FULL, width=2400, height=1600)
    media = media.replace('loading="lazy"', 'loading="eager" fetchpriority="high"') if media \
        else assets.reef_atmosphere("sunlit", 140)
    return (
        # The sentinel marks a dark hero: the header floats clear over it, as on Home and Buoy.
        '<section class="scene scene-full scene-top" id="top">'
        '<span class="hero-sentinel" aria-hidden="true"></span>'
        f'<div class="scene-media">{media}</div>'
        '<div class="scene-inner wrap"><div class="scene-text reveal">'
        '<p class="eyebrow">S.C.O.U.T. · Science</p><h1>Reading a reef from the surface</h1>'
        '<p class="scene-line">Two signals warn of bleaching before it shows: how long the water '
        "has run hot, and how alive the reef still sounds.</p>"
        "</div></div></section>"
    )


def _tier_strip(current: str) -> str:
    """The alert tiers as one strip, each 4 °C-weeks wide, in NOAA's own alert colours, the
    current tier at full strength and the rest dimmed; dhw.js moves the highlight and the marker
    (the marker stays hidden without JavaScript, where the level is still spelled out)."""
    cells = "".join(f'<li data-tier="{a[3]}"{" data-on" if a[3] == current else ""}><span>{a[1]}</span></li>'
                    for a in ALERT_LEVELS)
    return (f'<div class="dhw-scale" aria-hidden="true"><ol class="dhw-tiers">{cells}</ol>'
            '<span class="dhw-mark" data-dhw-mark hidden></span></div>')


def _heat(base: str) -> str:
    dhw = degree_heating_weeks(DEFAULT_HOTSPOT_C, DEFAULT_WEEKS)
    level, meaning, token = alert_level(DEFAULT_HOTSPOT_C, dhw)
    body = (
        '<div class="dhw">'
        '<div class="dhw-controls">'
        '<label class="dhw-ctl"><span>Above the warmest normal month</span>'
        f'<output data-dhw-hot-out>{DEFAULT_HOTSPOT_C:.1f} °C</output>'
        f'<input type="range" min="0" max="3" step="0.1" value="{DEFAULT_HOTSPOT_C}" data-dhw-hot></label>'
        '<label class="dhw-ctl"><span>For</span>'
        f'<output data-dhw-weeks-out>{DEFAULT_WEEKS} weeks</output>'
        f'<input type="range" min="0" max="12" step="1" value="{DEFAULT_WEEKS}" data-dhw-weeks></label>'
        "</div>"
        '<div class="dhw-result" aria-live="polite">'
        f'<p class="dhw-num"><span data-dhw-value>{dhw:g}</span> <small class="subtle">°C-weeks</small></p>'
        f'<p class="dhw-level"><i class="dhw-swatch" data-tier="{token}" data-dhw-swatch></i>'
        f"<span data-dhw-level>{level}</span></p>"
        f'<p class="subtle" data-dhw-meaning>{meaning}</p></div>'
        + _tier_strip(token) + "</div>"
    )
    foot = (
        '<dl class="metrics">'
        "<div><dt>MMM</dt><dd>The reef's warmest normal month, from a long satellite record.</dd></div>"
        "<div><dt>HotSpot</dt><dd>How far a day runs above it.</dd></div>"
        "<div><dt>DHW</dt><dd>HotSpots of 1 °C or more, added up over 12 weeks.</dd></div></dl>"
    )
    return c.section(
        c.head_block("Heat stress", "How heat becomes bleaching",
                     "Corals bleach after weeks of water above their warmest normal month. NOAA "
                     "measures that as degree heating weeks; try it.")
        + '<div class="stack-7">'
        + c.window("degree heating weeks · NOAA", body, dark=True,
                   data="data-dhw", foot=foot)
        + "</div>"
        '<p class="subtle stack-4">Illustrative numbers on NOAA\'s method, not a reading from the '
        "water.</p>"
        + f'<script defer src="{base}assets/js/dhw.js"></script>',
        sid="heat",
    )


def _bleaching(ctx: SiteContext) -> str:
    media = imagery.bleaching(ctx.base, ctx.img_dir) or assets.reef_atmosphere("reef", 150)
    return c.scene(
        eyebrow="What it looks like",
        title="Bleached, not yet dead",
        line="Staghorn coral on the Great Barrier Reef in 2017, white after a marine heatwave. "
             "Bleached coral can recover if the water cools in time.",
        media=media, layout="full", sid="bleaching")


def _hears(ctx: SiteContext) -> str:
    src = f"{ctx.base}assets/img/science/sesoko-spectrogram"
    img = (f'<img src="{src}.webp" srcset="{src}-1000.webp 1000w, {src}.webp 1800w" '
           'sizes="(min-width:1088px) 1000px, 100vw" width="1800" height="675" loading="lazy" '
           'decoding="async" alt="A spectrogram of 20 seconds of reef sound: dense bright streaks '
           'of snapping shrimp high in the frequency range, quieter fish calls below, a low hum at '
           'the bottom.">')
    # The band edges as dashed lines over the image, in a 100 × 100 view stretched to it; the
    # labels sit at each band's middle (theme/scenes.py, from the same BANDS).
    lines = "".join(f'<line x1="0" x2="100" y1="{100 * top:.2f}" y2="{100 * top:.2f}" '
                    'vector-effect="non-scaling-stroke"/>' for _, _, _, top, _ in BANDS)
    labels = "".join(f'<span class="band-label">{name} {hz}</span>' for name, hz, *_ in BANDS)
    body = (f'<figure class="spectro">{img}<div aria-hidden="true">'
            '<svg class="spectro-bands" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" '
            'stroke="currentColor" stroke-width="1" stroke-dasharray="4 4" stroke-opacity=".5">'
            f'{lines}</svg>{labels}</div></figure>')
    foot = '<dl class="metrics">' + "".join(
        f"<div><dt>{size}</dt><dd>{what}</dd></div>" for size, what in SUMMARY_BYTES) + "</dl>"
    return c.section(
        c.head_block("What the buoy hears", "A reef, in 14 bytes",
                     "A healthy reef is loud. Three times a day the buoy records a minute, reduces "
                     "it to a 14-byte summary and keeps the audio on board.")
        + '<div class="stack-7">'
        + c.window("hydrophone · Sesoko, Okinawa", body, dark=True, foot=foot)
        + "</div>"
        '<p class="subtle stack-4">A published recording (Lin et al. 2021), the reef the analysis '
        "was validated on; S.C.O.U.T. has not yet recorded its own.</p>",
        sid="hears",
    )


BOAT_NDSI = 0.5   # below this shore NDSI a clip is the passing boat, not the reef (validation doc)


def _pearson(pts: list[tuple[float, float]]) -> float:
    n = len(pts)
    mx, my = sum(p[0] for p in pts) / n, sum(p[1] for p in pts) / n
    cov = sum((x - mx) * (y - my) for x, y in pts)
    return cov / math.sqrt(sum((x - mx) ** 2 for x, _ in pts) * sum((y - my) ** 2 for _, y in pts))


def validation() -> tuple[int, int, float, list[tuple[float, float]]]:
    """(clips, sessions, Pearson r, points) from the committed validation results: shore NDSI from
    the full analysis against the buoy's 14-byte summary NDSI. The r leaves out the one boat clip,
    which on its own lifts r from 0.993 to 0.999 (acoustic-summary-validation.md), so the figure
    does not lean on an outlier; the scatter still shows every clip."""
    rows = list(csv.DictReader(_VALIDATION_CSV.open()))
    pts = [(float(r["NDSI"]), int(r["ndsi_e4"]) / 1e4) for r in rows]
    r = _pearson([p for p in pts if p[0] >= BOAT_NDSI])
    return len(pts), len({row["session"] for row in rows}), r, pts


def _scatter(pts: list[tuple[float, float]]) -> str:
    """Buoy NDSI against shore NDSI, with the line where they would agree exactly. Drawn in
    currentColor with SVG attributes, as the Buoy page's dial is."""
    x0, y0, w = 52, 8, 236           # plot box in a 300 × 300 view, room left and below for titles

    def px(v: float) -> float:
        return x0 + v * w

    def py(v: float) -> float:
        return y0 + (1 - v) * w

    dots = "".join(f'<circle cx="{px(x):.1f}" cy="{py(y):.1f}" r="3.6"/>' for x, y in pts)
    ticks = "".join(
        f'<text x="{px(v):.0f}" y="{y0 + w + 18}">{v:g}</text>'
        f'<text x="{x0 - 8}" y="{py(v) + 4:.0f}" text-anchor="end">{v:g}</text>' for v in (0, 0.5, 1))
    return (
        '<figure class="scatter plot reveal"><div aria-hidden="true">'
        '<svg viewBox="0 0 300 300" text-anchor="middle" fill="currentColor" stroke="currentColor" '
        'stroke-width="0">'
        f'<rect x="{x0}" y="{y0}" width="{w}" height="{w}" fill="none" stroke-width="1" stroke-opacity=".16"/>'
        f'<line x1="{px(0)}" y1="{py(0)}" x2="{px(1)}" y2="{py(1)}" stroke-width="1" '
        'stroke-dasharray="4 4" stroke-opacity=".45"/>'
        f"{ticks}"
        f'<text x="{px(0.5):.0f}" y="{y0 + w + 40}">Full analysis on shore</text>'
        f'<text transform="translate(12 {py(0.5):.0f}) rotate(-90)">Buoy\'s 14-byte summary</text>'
        f'<g class="a" fill-opacity=".85">{dots}</g>'
        "</svg></div>"
        '<figcaption class="subtle stack-3">Each dot is one minute of reef sound; on the dashed '
        "line the two agree exactly. The dot low on the left is a passing boat, and both caught it."
        "</figcaption></figure>"
    )


def _checked() -> str:
    clips, sessions, r, pts = validation()
    figures = (
        '<dl class="figures reveal stack-7">'
        f'<div class="figure-cell"><dt>One-minute recordings</dt><dd class="fx-count">{clips}</dd></div>'
        f'<div class="figure-cell"><dt>Monthly sessions, Aug 2017 to Jul 2018</dt>'
        f'<dd class="fx-count">{sessions}</dd></div>'
        f'<div class="figure-cell"><dt>Agreement with the full analysis (Pearson r, boat clip aside)</dt>'
        f"<dd>{r:.3f}</dd></div></dl>"
    )
    return c.section(
        '<div class="overview">'
        '<div class="overview-text reveal"><p class="eyebrow">Checked</p>'
        "<h2>The summary keeps the signal</h2>"
        '<p class="lead">Every recording was scored twice: by the full analysis on shore, and by '
        "the buoy's own 14-byte summary. They move together.</p>"
        f'<p class="stack-5"><a class="textlink" href="{_DOC_VALIDATION}">The results, '
        f"clip by clip {assets.ARROW}</a></p></div>"
        f"{_scatter(pts)}</div>{figures}",
        sid="checked",
    )


def _limits() -> str:
    """The limitations, then where to read further: the two full methods and the references, in
    the same section so the page ends without an orphaned block."""
    def cite(text: str, url: str) -> str:
        link = f' <a href="{url}">{url.split("//")[-1]}</a>' if url else ""
        return f"<li>{text}{link}</li>"

    items = "".join(cite(text, url) for text, url in _REFS)
    return c.section(
        c.head_block("Limitations", "What the data can't tell you yet")
        + '<div class="stack-6">' + c.spec(list(_LIMITS)) + "</div>"
        + '<p class="btn-row stack-6">'
        f'<a class="textlink" href="{_DOC_ENV}">Full method: heat stress {assets.ARROW}</a>'
        f'<a class="textlink" href="{_DOC_ACOUSTIC}">Full method: reef sound {assets.ARROW}</a></p>'
        # A disclosure in the site's mono label, not the browser's triangle (David, 2026-12-11).
        f'<details class="how-details stack-6" id="references"><summary class="micro-mono">'
        f'References · {len(_REFS)}</summary><ul class="refs stack-4">{items}</ul></details>',
        cls="section-sm", sid="limits",
    )


def body(ctx: SiteContext) -> str:
    return (
        _hero(ctx) + _heat(ctx.base) + _bleaching(ctx) + _hears(ctx) + _checked() + _limits()
        + c.cta("See it live", "The metrics on live data",
                f'<a class="btn btn-primary" href="{CONSOLE_URL}">Open the console</a>'
                '<a class="btn" href="../buoy/">How the data gets there</a>')
    )
