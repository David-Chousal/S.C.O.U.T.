"""Home: what S.C.O.U.T. is, told as scenes (ADR-0021, revamp plan §3.2).

The hero, the gap a buoy fills, four figures, what it measures, how a reading reaches shore,
the water it is built for, the latest updates, the count to Hawaii, and where the data lives. Budget: 450 words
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


# Values from docs/hub/facts.md. The cost is an engineering target, not a price claim.
# Only the large numbers count up; a single digit climbing from 0 reads as a glitch.
_FIGURES = (
    ("&lt;&#8202;$", "5,000", "", "Target system cost", True),
    ("", "46", "&#8202;B", "Per reading sent to shore", True),
    ("", "3", "", "Transmissions a day", False),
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


_SIGNALS = (
    ("temp", "Water temperature", "For NOAA's coral heat-stress metrics."),
    ("turbidity", "Turbidity", "Sediment and runoff clouding the water."),
    ("sound", "Reef soundscape", "Recorded on board, summarised for shore."),
    ("battery", "Battery &amp; health", "Whether the buoy will last the deployment."),
)


def _signals() -> str:
    items = "".join(
        f'<li class="signal">{assets.glyph(g)}<h3>{t}</h3><p>{b}</p></li>'
        for g, t, b in _SIGNALS)
    return c.section(
        c.head_block("What it measures", "Four signals, one buoy")
        + f'<ul class="signals fx-steps stack-7">{items}</ul>'
        + f'<p class="stack-6"><a class="textlink" href="buoy/">See the buoy {_ARROW}</a></p>',
        sid="senses",
    )


def _path() -> str:
    return c.section(
        c.head_block("How it works", "From the reef to the console")
        + '<div class="stack-7 fx-steps-host">'
        + c.steps([
            ("Sense", "Wakes every 30 minutes to read its sensors."),
            ("Store", "Logs every reading on board. Audio never leaves the buoy."),
            ("Send", "Three times a day, a 46-byte LoRa packet goes to shore."),
            ("Publish", "A shore station forwards it to the team console."),
        ]).replace('class="steps"', 'class="steps fx-steps"', 1)
        + "</div>",
        cls="section-sm",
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


def _countdown(today: date | None = None) -> str:
    days = (HAWAII_START - (today or date.today())).days
    if days > 0:
        figure = (f'<span class="fx-count" data-countdown="{HAWAII_START.isoformat()}">'
                  f"{days:,}</span> days to Hawaii")
        note = "The live deployment begins in March 2027."
    else:
        figure, note = "On the water in Hawaii", "The live deployment began in March 2027."
    return c.section(
        '<div class="countdown center reveal"><p class="eyebrow">Next</p>'
        f'<p class="countdown-figure">{figure}</p><p class="lead">{note} '
        '<a href="about/#roadmap">See the roadmap</a></p></div>',
        cls="section-sm",
        sid="hawaii",
    )


def _console_band() -> str:
    """Where the readings are. The site shows no buoy data or status, real or simulated
    (ADR-0020 §9): the console is the one place that tells the buoy's story."""
    return c.section(
        '<div class="bento align-center live-band">'
        '<div class="col-4"><p class="eyebrow">The data</p>'
        '<h2>Every reading lives in the team console</h2>'
        '<p class="live-note">Guests can sign in to read them.</p></div>'
        '<div class="col-2"><div class="btn-row">'
        f'<a class="btn btn-primary" href="{CONSOLE_URL}">Open the console {_ARROW}</a></div></div>'
        "</div>",
        sid="live",
    )


def body(ctx: SiteContext) -> str:
    return (
        _hero(ctx)
        + _gap(ctx)
        + _figures()
        + _signals()
        + _path()
        + _nearshore(ctx)
        + _latest(ctx)
        + _countdown()
        + _console_band()
    )
