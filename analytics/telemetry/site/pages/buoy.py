"""Buoy (was Technology, renamed by ADR-0021 §6): the buoy, told the way SpaceX tells a vehicle.

A full-screen dark hero with Test Assembly 10 rendered from its CAD, four figures, a pinned
sequence that takes the real parts apart one at a time, an overview beside the facts.md spec table, the water it works
in, the 46-byte packet and the stability explorer framed as product windows (after Linear), and
John's drawings as blueprints. Budget: 800 words (``test_site_word_budget``); the engineering
detail lives in the docs under "Further reading".
"""

from __future__ import annotations

import html

from .. import assets, components as c, drawings, imagery
from ..context import SiteContext
from ..layout import CONSOLE_URL

TITLE = "Buoy · S.C.O.U.T."
DESCRIPTION = (
    "The S.C.O.U.T. buoy: a battery-powered nearshore buoy that sleeps between readings, logs on "
    "board, and sends a 46-byte LoRa packet to shore three times a day."
)

_REPO = "https://github.com/David-Chousal/S.C.O.U.T."
_DOC = f"{_REPO}/blob/main/docs"

# The spec block: (label, value, facts.md row, evidence that row must contain). Every value comes
# from docs/hub/facts.md; test_instrument_layer.py fails if a row stops saying it. The LoRa
# spreading factor is left out on purpose: facts.md gives SF12 in "LoRa modem config" and SF7 in
# "Delivery scheme", and that contradiction is for the team to settle, not this page.
SPEC = (
    ("Deployment depth", "2–8 m", "Deployment depth", ("2–8 m",)),
    ("Endurance", "1+ year unattended (target)", "Autonomous deployment", ("1+ year",)),
    ("Build platform", "Feather M0 + RFM95", "MCU + radio (build)", ("Feather M0 + RFM95",)),
    ("Radio", "915 MHz LoRa · BW 500 kHz · +11 dBm", "LoRa modem config",
     ("915.0 MHz", "BW 500 kHz", "+11 dBm")),
    ("Transmit", "3 slots a day · 00:10 / 08:10 / 16:10 UTC", "Daily packet",
     ("3 fixed TX slots per day", "00:10 / 08:10 / 16:10 UTC")),
    ("Range", "~2 km line of sight (datasheet)", "LoRa range", ("~2 km line of sight",)),
    ("Water temperature", "DS18B20 · ±0.5 °C", "Temperature", ("DS18B20", "±0.5 °C")),
    ("Turbidity", "Raw ADC counts · higher = clearer", "Turbidity polarity", ("CLEARER",)),
    ("Power", "Two primary lithium D cells (direction, not final)",
     "Battery chemistry (deployment)", ("two primary lithium D cells",)),
    ("Electronics housing", "4.4 in ID × 5 in tall", "Enclosure dimensions",
     ("4.4 in inside diameter × 5 in tall",)),
    ("Cost", "< $5,000 (engineering target)", "Total system cost",
     ("< $5,000", "Engineering target only")),
)



_ARROW = ('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" '
          'aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke-linecap="round" '
          'stroke-linejoin="round"/></svg>')


# The exploded view: Test Assembly 10's real parts, meshed from the repo's STEP files and rendered
# from one orthographic camera (scripts/buoy_renders/), one transparent layer each, drawn apart
# to scale. (layer, name, what it is). Order: top to bottom. On a view timeline each layer starts
# where the part sits assembled (theme/scenes.py) and moves to its drawn place.
_PARTS = (
    ("cap", "Cap", "Three PG11 cable glands and an SMA bulkhead for the antenna; ten bolts hold it "
                   "down"),
    ("stack", "Electronics stack", "Controller, radio, clock and log in a harness that slides "
                                   "into the housing, batteries at the bottom"),
    ("float", "Float", "Printed in one piece: a 5.25 in housing compartment, eight fins, four "
                       "loops and a waterline scale"),
    ("pod", "Sensor pod", "The turbidity sensor in a ribbed, sealed pod that hangs below"),
)
_RENDERS = "assets/img/buoy"
# The exploded view's render layers, in paint order (scripts/buoy-renders/shots.json).
LAYERS = ("pod", "float-back", "stack", "cap", "float-front")


def _hero(ctx: SiteContext) -> str:
    src = f"{ctx.base}{_RENDERS}/ta10-hero"
    art = (f'<img class="buoy-render" src="{src}.webp" srcset="{src}-1000.webp 1000w, '
           f'{src}.webp 1569w" sizes="(min-width:1088px) 600px, 90vw" width="1569" '
           'height="1365" alt="The S.C.O.U.T. buoy, Test Assembly 10: a printed float with '
           'S.C.O.U.T. lettered on its side, four lifting loops, eight fins and a bolted cap." '
           'fetchpriority="high" decoding="async">')
    return (
        # The sentinel marks a dark hero: the header floats clear over it, as on Home.
        '<section class="scene scene-full buoy-hero" id="top">'
        '<span class="hero-sentinel" aria-hidden="true"></span>'
        f'<div class="scene-media buoy-hero-art">{art}</div>'
        '<div class="scene-inner wrap"><div class="scene-text reveal">'
        '<p class="eyebrow">S.C.O.U.T. · Buoy</p><h1>The buoy</h1>'
        '<p class="scene-line">A printed float that carries a sealed electronics bay, one sensor '
        "of each type below, and a radio that calls shore three times a day.</p>"
        '<div class="btn-row scene-action">'
        f'<a class="btn btn-primary" href="#build">How it is built {_ARROW}</a>'
        '<a class="btn" href="#packet">What it sends</a></div>'
        "</div></div></section>"
    )


# Values from docs/hub/facts.md, as in SPEC below.
_FIGURES = (
    ("2–8", "&#8202;m", "Deployment depth"),
    ("1+", "&#8202;yr", "Unattended, the target"),
    ("46", "&#8202;B", "Per reading sent to shore"),
    ("~2", "&#8202;km", "Radio range, line of sight (datasheet)"),
)


def _figures() -> str:
    cells = "".join(f'<div class="figure-cell"><dt>{label}</dt><dd>{value}{unit}</dd></div>'
                    for value, unit, label in _FIGURES)
    return c.section(f'<dl class="figures reveal">{cells}</dl>', cls="section-sm", sid="figures")


def _sequence(ctx: SiteContext) -> str:
    steps = "".join(
        f'<li class="ex-step"><b>{name}</b><span>{what}</span></li>' for _, name, what in _PARTS)
    src = f"{ctx.base}{_RENDERS}"
    # Painted bottom to top: the float's back half, then the stack and cap, then its front half,
    # so the parts sit inside the float rather than behind it.
    layers = "".join(
        f'<img class="ex-layer ex-{key}" src="{src}/ta10-layer-{key}.webp" '
        f'srcset="{src}/ta10-layer-{key}-550.webp 550w, {src}/ta10-layer-{key}.webp 1100w" '
        'sizes="(min-width:1088px) 420px, 45vw" width="1100" height="2400" alt="" '
        'loading="lazy" decoding="async">'
        for key in LAYERS)
    return (
        '<section class="explode-scroll" id="build"><div class="explode-stage wrap">'
        '<div class="explode-text">'
        + c.head_block("How it is built", "Four parts, sealed above, sensing below")
        + f'<ol class="ex-steps">{steps}</ol>'
        '</div>'
        '<div class="explode-art" role="img" aria-label="Test Assembly 10 drawn apart: the cap, '
        'the electronics stack, the float and the sensor pod, top to bottom.">'
        f"{layers}</div></div></section>"
    )


# The spec sheet's groups, in reading order: (heading, the SPEC labels under it).
_SPEC_GROUPS = (
    ("In the water", ("Deployment depth", "Endurance")),
    ("Radio", ("Build platform", "Radio", "Transmit", "Range")),
    ("Sensing", ("Water temperature", "Turbidity")),
    ("Build", ("Power", "Electronics housing", "Cost")),
)

# A day on the buoy, from facts.md: it wakes every half hour to read and log, and sends at three
# fixed slots (SPEC's Transmit row). Minutes after 00:00 UTC.
WAKE_EVERY_MIN = 30
SEND_AT_MIN = (10, 8 * 60 + 10, 16 * 60 + 10)


def _day_dial(base: str) -> str:
    """A 24-hour dial, midnight at the top, like a watch face: a dot for every wake (48 a day), a
    haloed accent bead on the outer ring at each of the three send slots, and, once dial.js runs, the outer ring
    drawn in to the current time in UTC and the next send in the caption. Decorative; the caption says what it
    shows. Drawn in currentColor with presentation attributes, so it adds nothing to the shared
    stylesheet beyond its three colour rules (theme/scenes.py)."""
    import math
    cx = cy = 150

    def at(minute: int, r: float) -> tuple[float, float]:
        a = minute / 1440 * 2 * math.pi - math.pi / 2
        return cx + r * math.cos(a), cy + r * math.sin(a)

    def text(x: float, y: float, s: object, extra: str = "") -> str:
        return f'<text x="{x:.1f}" y="{y:.1f}"{extra}>{s}</text>'

    def send(m: int) -> str:
        # A send slot: a haloed bead on the outer ring (its own orbit, clear of the wake dots), and
        # its time just outside, anchored away from the ring. One group, so dial.js lands it whole.
        bx, by = at(m, 124)
        x, y = at(m, 140)
        side = ' text-anchor="end"' if x < cx - 8 else ' text-anchor="start"' if x > cx + 8 else ""
        return (f'<g class="a" data-send="{m}"><circle cx="{bx:.1f}" cy="{by:.1f}" r="8" fill-opacity=".14"/>'
                f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="4"/>'
                + text(x, y + (-2 if y < cy - 60 else 5), f"{m // 60:02d}:{m % 60:02d}", side) + "</g>")

    wakes = "".join('<circle cx="{:.1f}" cy="{:.1f}" r="1.8"/>'.format(*at(m, 104))
                    for m in range(0, 1440, WAKE_EVERY_MIN))
    hours = "".join(text(*at(h * 60, 84), f"{h:02d}", ' fill-opacity=".55" dy="4"') for h in (0, 6, 12, 18))
    return (
        f'<figure class="day-dial reveal" data-day-dial data-sends="{list(SEND_AT_MIN)}">'
        '<div aria-hidden="true">'
        '<svg viewBox="2 2 296 296" text-anchor="middle" fill="currentColor" stroke="currentColor" '
        'stroke-width="0">'
        f'<circle cx="{cx}" cy="{cy}" r="124" fill="none" stroke-width="1" stroke-opacity=".16"/>'
        f'<g data-wakes>{wakes}</g>{hours}'
        # The day so far: the outer ring drawn in from midnight to the time now, ending in a dot,
        # like an activity ring (a hand and an arrow read badly, David, 2026-12-10). dial.js sets
        # the arc's length and turns the dot; without it neither shows.
        + f'<circle data-now-arc cx="{cx}" cy="{cy}" r="124" fill="none" stroke-width="1.5" pathLength="1440" '
        f'stroke-dasharray="0 1440" transform="rotate(-90 {cx} {cy})"/>'
        + f'<g data-now opacity="0"><circle class="n" cx="{cx}" cy="{cy - 124}" r="3.5"/></g>'
        # The sends sit over the ring, so the day-so-far arc passes beneath them.
        + "".join(send(m) for m in SEND_AT_MIN)
        + f'<text class="a" data-send-total x="{cx}" y="{cy + 50}">{len(SEND_AT_MIN)} sent to shore</text>'
        + f'<text class="n" x="{cx}" y="{cy + 6}">{1440 // WAKE_EVERY_MIN}</text>'
        + text(cx, cy + 24, "readings a day", ' fill-opacity=".8"')
        + f'<line x1="{cx - 18}" y1="{cy + 34}" x2="{cx + 18}" y2="{cy + 34}" stroke-width="1" stroke-opacity=".3"/>'
        + '</svg></div><figcaption class="subtle stack-3">A day on the buoy, in UTC.'
        '<span data-dial-next></span></figcaption></figure>'
        f'<script defer src="{base}assets/js/dial.js"></script>'
    )


def _overview(ctx: SiteContext) -> str:
    spec = {label: value for label, value, _, _ in SPEC}
    groups = "".join(
        f'<section class="spec-group reveal"><h3 class="eyebrow">{head}</h3><dl class="spec-block">'
        + "".join(f'<div><dt class="subtle">{label}</dt><dd>{spec[label]}</dd></div>' for label in labels)
        + "</dl></section>"
        for head, labels in _SPEC_GROUPS)
    return c.section(
        '<div class="overview">'
        '<div class="overview-text reveal"><p class="eyebrow">At a glance</p>'
        "<h2>Overview</h2>"
        '<p class="lead">It sleeps almost all the time, waking every half hour to read its sensors '
        "and calling shore three times a day.</p>"
        f'<p class="subtle">Values from the <a href="{_REPO}/blob/main/docs/hub/facts.md">'
        "Knowledge Hub facts</a>; none is a field measurement yet.</p></div>"
        f"{_day_dial(ctx.base)}</div>"
        f'<div class="spec-sheet">{groups}</div>',
        sid="glance",
    )


def _water(ctx: SiteContext) -> str:
    media = imagery.scene_photo(imagery.TURTLE, imagery.TURTLE_ALT, ctx.base, ctx.img_dir,
                                sizes=assets.SIZES_FULL, width=2400, height=1600)
    if not media:
        media = assets.reef_atmosphere("sunlit", 130)
    return c.scene(
        eyebrow="Where it goes",
        title="Two to eight metres, inside the reef crest",
        line="Shallow water that warms fastest, clouds after rain, and that satellites see "
             "least. The buoy floats at its surface; the sensor pod hangs in it.",
        media=media,
        layout="full",
        side="end",
        sid="water",
    )


# The 46-byte v5 packet in reading order: (name, bytes, what it carries, decoded example). Grouped
# from the shore codec's struct format (shore/scout_shore/packet.py). The example is the
# reference packet CI checks the firmware and the shore decoder against
# (scripts/check_packet_contract.py, CANONICAL), not a reading from the water (ADR-0020 §9);
# test_site_buoy.py fails if the bytes or the decoded values drift from it.
PACKET_EXAMPLE_HEX = (
    "05 01 00 00 b5 84 6b 2a 00 00 00 54 0a 02 02 d0 0c 50 27 01 00 09 02 05 01 00 01 00 7c f0 "
    "42 f4 d4 fb 1d fc f7 26 0a 00 18 00 74 e6 0a 59")
PACKET_FIELDS = (
    ("Version", 1, "which packet layout this is", "5"),
    ("Buoy", 2, "which buoy sent it", "SCOUT-01"),
    ("Time", 4, "when, UTC", "2027-03-01 00:00"),
    ("Record", 4, "a counter, so gaps show", "42"),
    ("Temperature", 2, "°C, to a hundredth", "26.44 °C"),
    ("Turbidity", 2, "raw optical reading", "514"),
    ("Battery", 2, "millivolts", "3,280 mV"),
    ("Uptime", 4, "seconds since boot", "75,600 s"),
    ("Events", 2, "what happened this cycle", "SD retry, low-battery skip"),
    ("Health", 1, "sensor and storage state", "watchdog reset, SD init fail"),
    ("Audio", 1, "whether it recorded", "yes"),
    ("Firmware", 3, "version", "0.1.0"),
    ("Reef sound", 14, "four band levels, NDSI, 10 snaps and 24 clipped samples", "NDSI 0.9975"),
    ("Settings", 2, "a check that settings arrived", "0xE674"),
    ("CRC", 2, "drops a damaged packet", "0x590A"),
)
_DEFAULT_FIELD = 4  # Temperature: the reading a visitor expects to find


def _field_ranges() -> list[tuple[int, int]]:
    """(first byte, last byte) of each field, in order."""
    out, at = [], 0
    for _, size, _, _ in PACKET_FIELDS:
        out.append((at, at + size - 1))
        at += size
    return out


def _detail(i: int) -> str:
    name, size, meaning, value = PACKET_FIELDS[i]
    first, last = _field_ranges()[i]
    span = f"byte {first}" if first == last else f"bytes {first}–{last}"
    raw = " ".join(PACKET_EXAMPLE_HEX.split()[first:last + 1])
    return (f'<p class="pk-name">{name}</p><p class="pk-value">{value}</p>'
            f'<p class="pk-meta">{span} · {size} B · <code>{raw}</code></p>'
            f'<p class="pk-meaning">{meaning}</p>')


def _window(title: str, body: str, *, dark: bool = False, data: str = "", foot: str = "") -> str:
    """A product window (after Linear): a title bar over the thing itself and an optional footer."""
    tone = " window-dark" if dark else ""
    attr = f" {data}" if data else ""
    foot_html = f'<div class="window-foot">{foot}</div>' if foot else ""
    return (f'<figure class="window{tone} reveal"{attr}><div class="window-bar">'
            f'<span class="window-dots" aria-hidden="true"></span>'
            f'<span class="window-title">{title}</span></div>'
            f'<div class="window-body">{body}</div>{foot_html}</figure>')


def _packet(ctx: SiteContext) -> str:
    hexes = PACKET_EXAMPLE_HEX.split()
    owner = [i for i, (a, b) in enumerate(_field_ranges()) for _ in range(a, b + 1)]

    def on(i: int) -> str:
        return " on" if i == _DEFAULT_FIELD else ""

    keys = "".join(
        f'<li class="pk pk-b{size}{on(i)}" data-f="{i}" tabindex="0" '
        f'data-detail="{html.escape(_detail(i), quote=True)}">'
        f'<span class="pk-label">{name}</span></li>'
        for i, (name, size, _, _) in enumerate(PACKET_FIELDS))
    cells = "".join(
        (f'<span class="pk-off">{at:02d}</span>' if at % 8 == 0 else "")
        + f'<span class="pk-byte{on(owner[at])}" data-f="{owner[at]}">{h}</span>'
        for at, h in enumerate(hexes))
    body = (
        '<div class="inspector">'
        f'<div class="pk-detail" aria-live="polite">{_detail(_DEFAULT_FIELD)}</div>'
        f'<div class="pk-hex" aria-hidden="true">{cells}</div>'
        '<ol class="packet-strip" aria-label="The fields of a packet, in order; select one to '
        f'inspect it">{keys}</ol>'
        '<div class="packet-ruler" aria-hidden="true"><span>0</span><span>46 B</span></div></div>')
    return c.section(
        c.head_block("What it sends", "46 bytes, three times a day",
                     "Raw audio never leaves the buoy. Each packet carries the latest reading "
                     "and a 14-byte summary of the reef's sound.")
        + '<div class="stack-7">'
        + _window("packet · v5 · reference vector", body, dark=True, data="data-packet")
        + "</div>"
        '<p class="subtle stack-4">The reference packet the firmware and the shore decoder are '
        "both tested against, not a reading from the water.</p>"
        # On a phone a 1-byte field is a few pixels wide, too small to tap: the same fields as
        # a table are the equivalent control (WCAG 2.5.8).
        + '<details class="how-details stack-4"><summary>All 15 fields</summary>'
        + c.spec([(name, f"{size} B · {meaning} · {value}")
                  for name, size, meaning, value in PACKET_FIELDS])
        + "</details>"
        + c.slot_divider().replace('<div class="wrap">', "<div>", 1)
        + f'<script defer src="{ctx.base}assets/js/packet.js"></script>',
        sid="packet",
    )


def _stability(ctx: SiteContext) -> str:
    """The stability stage (static/explorer/): pick a design, see it float in 3D, tilt it, read
    whether it comes back. Framed as a product window, the method's three numbers in its footer."""
    base = f"{ctx.base}assets/explorer/"
    facts = (
        '<dl class="metrics">'
        "<div><dt>3 mm</dt><dd>Each design\u2019s real CAD, filled with water in 3 mm cubes, finds "
        "its waterline.</dd></div>"
        "<div><dt>5\u00b0</dt><dd>It is tilted in 5\u00b0 steps, upright to upside down.</dd></div>"
        "<div><dt>~1%</dt><dd>Against a plain cylinder, draft and stiffness agree to about "
        "1%.</dd></div></dl>")
    return (
        '<div class="drawings sim">'
        '<div class="drawings-head reveal"><p class="eyebrow">Stability</p>'
        "<h2>Does it float upright?</h2>"
        '<p class="drawings-sub">Everything heavy sits above the waterline, so every design is '
        "floated in software before it is printed. Pick one, tilt it, and see whether it rights "
        "itself.</p></div>"
        f'<link rel="stylesheet" href="{base}explorer.css">'
        + _window("stability explorer · every design, floated and tilted",
                  f'<div class="xp" data-explorer data-base="{base}"></div>',
                  foot=facts)
        + f'<script defer src="{base}explorer.js"></script>'
        f'<script defer src="{base}explorer-ui.js"></script>'
        '<div class="prose reveal stack-4">'
        '<details class="how-details"><summary>What it does not tell us yet</summary>'
        "<p>Many part masses are estimated from CAD, not weighed, and the model is still water "
        "only: no waves, wind or mooring pull. The 3D tilt shows direction; the curve gives the "
        "numbers. Every estimate is listed in the simulator\u2019s "
        f'<a class="textlink" href="{_REPO}/blob/main/mechanical/simulations/buoy-stability/README.md">README</a>.'
        "</p></details></div></div>"
    )


def _parts(ctx: SiteContext) -> str:
    return (
        '<section class="blueprints" id="parts"><div class="wrap">'
        + drawings.grid(ctx.base, eyebrow="How it is made", heading="The printed parts",
                        sub="John Ryan Myrdal's drawings for the two floats, the electronics "
                            "housing and its cap, and the turbidity-sensor housing, printed in PETG. "
                            "Each opens its full sheet.")
        + "</div></section>"
    )


_REFS_DOCS = [
    ("Engineering Design Document", f"{_DOC}/engineering/engineering-design-document.md"),
    ("Shore Station (ESP32-S3)", f"{_DOC}/engineering/shore-station.md"),
    ("On-Board CSV Data Schema", f"{_DOC}/engineering/data-schema.md"),
    ("ADR-0001 · MCU and radio selection", f"{_DOC}/decisions/0001-mcu-and-radio-selection.md"),
    ("ADR-0003 · Single-point sensing", f"{_DOC}/decisions/0003-single-point-sensing.md"),
    ("ADR-0010 · Acoustic summary over LoRa", f"{_DOC}/decisions/0010-acoustic-summary-over-lora.md"),
]


def _reading() -> str:
    links = "".join(f'<li><a href="{url}">{name}</a></li>' for name, url in _REFS_DOCS)
    return c.section(
        c.head_block("Further reading", "The engineering, in full")
        + f'<ul class="refs reading stack-6">{links}</ul>',
        cls="section-sm",
        sid="reading",
    )


def body(ctx: SiteContext) -> str:
    return (
        _hero(ctx)
        + _figures()
        + _sequence(ctx)
        + _overview(ctx)
        + _water(ctx)
        + _packet(ctx)
        + c.section(_stability(ctx), cls="section-sm", sid="stability")
        + _parts(ctx)
        + _reading()
        + c.cta("Next", "The science behind the metrics",
                '<a class="btn btn-primary" href="../science/">Read the science</a>'
                f'<a class="btn" href="{CONSOLE_URL}">Open the console</a>')
    )
