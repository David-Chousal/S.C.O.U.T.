"""Home: what S.C.O.U.T. is, told as scenes (ADR-0021, revamp plan §3.2).

The hero, the gap a buoy fills, four figures, a day on the buoy (what it reads and when it
sends), the water it is built for, the latest updates, the count to Hawaii, and where the data
lives. Budget: 450 words
(``test_site_word_budget``). Longer explanations live on the Buoy and Science pages and
in the engineering docs.
"""

from __future__ import annotations

from datetime import date

from .. import assets, components as c, imagery
from ..context import SiteContext
from ..layout import CONSOLE_URL
from . import updates
from .about import HAWAII_START

TITLE = "S.C.O.U.T. · Nearshore Ocean Monitoring Buoy"
DESCRIPTION = (
    "S.C.O.U.T. is a low-cost, battery-powered nearshore monitoring buoy measuring reef "
    "temperature, turbidity and health, and computing NOAA Coral Reef Watch thermal-stress "
    "metrics. Santa Clara University Senior Design Capstone, 2026–2027."
)

_ARROW = ('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" '
          'aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke-linecap="round" '
          'stroke-linejoin="round"/></svg>')

# Beside the text in a split scene: half the content width on wide screens.
_SIZES_HALF = "(min-width:1088px) 520px, 100vw"


def _hero(ctx: SiteContext) -> str:
    # No credit over the frame: every photograph's attribution is on the Credits page.
    hero_media = imagery.hero(ctx.base, ctx.img_dir)
    return (
        '<section class="hero">'
        # Watched by reveal.js: while this marker is on screen the header is over the
        # photograph and goes transparent. An observer, not a scroll handler.
        '<span class="hero-sentinel" aria-hidden="true"></span>'
        f'<figure class="hero-figure">{hero_media}<div class="hero-scrim"></div></figure>'
        '<div class="wrap hero-body">'
        # The same three beats as every scene: the name, the title, one plain line saying what
        # it is (David, 2026-12-11). The acronym's expansion is the eyebrow, so the screen no
        # longer carries two caps labels and a wrapped one on a phone.
        '<p class="eyebrow">Santa Clara Oceanic Utilities Transmitter</p>'
        '<h1 class="hero-title">S.C.O.U.T.</h1>'
        '<p class="scene-line">A low-cost buoy that watches the health of nearshore reefs, '
        'built by students at Santa Clara University.</p>'
        '<div class="btn-row">'
        f'<a class="btn btn-primary" href="buoy/">See the buoy {_ARROW}</a>'
        f'<a class="btn" href="{CONSOLE_URL}">Open the console</a>'
        "</div></div></section>"
    )


def _gap(ctx: SiteContext) -> str:
    reef = imagery.CATALOG_BY_KEY["coral-detail"]
    media = assets.picture(
        f'<img src="{ctx.base}assets/img/{reef.photo.file}" alt="{reef.alt}" loading="lazy" '
        'decoding="async" width="900" height="1200">', _SIZES_HALF)
    return c.scene(
        eyebrow="The gap",
        title="Reefs are changing in water few instruments watch",
        line="Reef instruments cost tens of thousands of dollars and are serviced every few "
             "years, and satellites lose accuracy in the shallows. Reef scientists asked us for "
             "affordable data from nearshore water.",
        media=f'<div class="fx-wipe">{media}</div>',
        side="end",
        sid="gap",
    )


# Values from docs/hub/facts.md. The cost is an engineering target, not a price claim. The packet
# size and the three sends a day left the band on 2026-12-11: the day chart below draws both.
# Only the large numbers count up; a single digit climbing from 0 reads as a glitch.
_FIGURES = (
    ("&lt;&#8202;$", "5,000", "", "Target system cost", True),
    ("", "1+", "&#8202;yr", "Unattended, the target", False),
    ("", "2", "", "Lithium D cells, no solar panel", False),
    ("~", "2", "&#8202;km", "Radio range, line of sight (datasheet)", False),
)


def _figures() -> str:
    cells = "".join(
        f'<div class="figure-cell"><dt>{label}</dt><dd>{pre}'
        + (f'<span class="fx-count">{value}</span>' if counts else value)
        + f"{post}</dd></div>"
        for pre, value, post, label, counts in _FIGURES)
    return c.section(f'<dl class="figures reveal">{cells}</dl>', cls="section-sm",
                     sid="figures")


# A day on the buoy (David, 2026-12-11): one 24-hour chart in place of the four signal cards and
# the four steps. Every mark is a scheduled event from docs/hub/facts.md, never a reading
# (ADR-0020 §9): a sensor wake every 30 minutes, a 60 s audio clip at 00:00, 08:00 and 16:00 UTC
# (ADR-0011), and a 46-byte packet ten minutes after each (config.h TX_SLOTS_SOD). Clips and
# packets are drawn wider than their true length so they can be seen.
_DAY_MIN = 24 * 60
_WAKE_EVERY_MIN = 30
_CLIP_HOURS = (0, 8, 16)
_TX_AFTER_MIN = 10
_GRID_EVERY_H = 2


def _x(minute: int) -> str:
    """A minute of the day on the chart's 0–1000 axis."""
    return f"{minute / _DAY_MIN * 1000:g}"


def _strip(marks: str) -> str:
    grid = "".join(f'<line x1="{_x(h * 60)}" x2="{_x(h * 60)}" y1="0" y2="100"/>'
                   for h in range(0, 25, _GRID_EVERY_H))
    # Stroke widths sit on the groups (they inherit); the stylesheet only colours them.
    return ('<svg class="day-strip" viewBox="0 0 1000 100" preserveAspectRatio="none" '
            f'aria-hidden="true"><g class="day-grid" stroke-width="1">{grid}</g>{marks}</svg>')


def _day_rows() -> tuple[tuple[str, str, str, str, str], ...]:
    wakes = "".join(f'<line x1="{_x(m)}" x2="{_x(m)}" y1="38" y2="62"/>'
                    for m in range(0, _DAY_MIN, _WAKE_EVERY_MIN))
    clips = "".join(f'<line x1="{_x(h * 60)}" x2="{_x(h * 60)}" y1="26" y2="74"/>'
                    for h in _CLIP_HOURS)
    sends = "".join(f'<line x1="{_x(h * 60 + _TX_AFTER_MIN)}" x2="{_x(h * 60 + _TX_AFTER_MIN)}" '
                    'y1="50" y2="50.01"/>' for h in _CLIP_HOURS)
    return (
        ("01", "Sense", "Temperature and turbidity", "Every 30 min",
         f'<g class="day-wake" stroke-width="1.5">{wakes}</g>'),
        ("02", "Record", "Reef sound", "60 s at 00, 08 and 16 h",
         f'<g class="day-clip" stroke-width="8" stroke-linecap="round">{clips}</g>'),
        ("03", "Send", "Packet to shore", "46 B, 10 min later",
         f'<g class="day-send" stroke-width="12" stroke-linecap="round">{sends}</g>'),
    )


def _day() -> str:
    rows = "".join(
        f'<li class="day-row"><div class="day-label"><p class="micro-mono day-verb"><span>{n}</span> {verb}</p>'
        f'<h3>{title}</h3><p class="micro-mono">{spec}</p></div>{_strip(marks)}</li>'
        for n, verb, title, spec, marks in _day_rows())
    hours = "".join(f"<span>{h:02d}</span>" for h in range(0, 25, 4))
    return c.section(
        c.head_block("How it works", "A day on the buoy")
        + '<div class="day stack-7">'
        + f'<ol class="day-rows fx-steps">{rows}</ol>'
        + f'<div class="micro-mono day-axis" aria-hidden="true"><span>UTC</span><div>{hours}</div></div></div>'
        + f'<p class="stack-6"><a class="textlink" href="buoy/#packet">What a packet carries {_ARROW}</a></p>',
        sid="how",
    )


def _nearshore(ctx: SiteContext) -> str:
    media = imagery.scene_photo(imagery.NEARSHORE, imagery.NEARSHORE_ALT, ctx.base,
                                ctx.img_dir, sizes=assets.SIZES_FULL, width=2400,
                                        height=1600)
    if not media:
        media = assets.reef_atmosphere("sunlit", 120)
    return c.scene(
        eyebrow="Where it works",
        title="Built for the nearshore",
        line="Shallow, productive water between the beach and the reef crest, where reef life "
             "is richest and satellites see least.",
        media=media,
        layout="full",
        sid="nearshore",
    )


def _latest(ctx: SiteContext) -> str:
    """The three newest Updates entries, each a tile linking to its place on the Updates page."""
    return c.section(
        c.head_block("Updates", "Latest from the project")
        + f'<div class="stack-7">{updates.tiles(ctx.base)}</div>'
        + f'<p class="stack-6"><a class="textlink" href="{ctx.base}updates/">All updates {_ARROW}</a></p>',
        sid="updates",
    )


def _close(today: date | None = None) -> str:
    """The page's last beat: the count to Hawaii, then where the readings are. One left-set
    section (David, 2026-12-11: a centred count followed by a left-set band read as two endings).
    The site shows no buoy data or status, real or simulated (ADR-0020 §9): the console is the
    one place that tells the buoy's story."""
    days = (HAWAII_START - (today or date.today())).days
    if days > 0:
        figure = (f'<span class="fx-count" data-countdown="{HAWAII_START.isoformat()}">'
                  f"{days:,}</span> days to Hawaii")
        note = "The live deployment begins in March 2027."
    else:
        figure, note = "On the water in Hawaii", "The live deployment began in March 2027."
    return c.section(
        '<div class="countdown reveal"><p class="eyebrow">Next</p>'
        f'<p class="countdown-figure">{figure}</p><p class="lead">{note} '
        '<a href="about/#roadmap">See the roadmap</a></p></div>'
        '<div class="bento align-center live-band stack-7" id="live">'
        '<div class="col-4"><h2>Every reading lives in the team console</h2>'
        '<p class="live-note">Guests can sign in to read them.</p></div>'
        '<div class="col-2"><div class="btn-row">'
        f'<a class="btn btn-primary" href="{CONSOLE_URL}">Open the console {_ARROW}</a></div></div>'
        "</div>",
        sid="hawaii",
    )


def body(ctx: SiteContext) -> str:
    return (
        _hero(ctx)
        + _gap(ctx)
        + _figures()
        + _day()
        + _nearshore(ctx)
        + _latest(ctx)
        + _close()
    )
