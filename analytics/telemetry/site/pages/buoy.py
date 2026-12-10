"""Buoy (was Technology, renamed by ADR-0021 §6): the buoy as scenes.

What it is (an exploded schematic), what it is made of (the facts.md spec table), what it sends
(the 46-byte packet, explorable byte by byte), whether it floats upright (the stability
explorer) and how it is printed (John's drawings). Budget: 800 words
(``test_site_word_budget``). The engineering detail this page used to carry lives in the docs
linked under "Further reading".
"""

from __future__ import annotations

from .. import components as c, drawings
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



def _head() -> str:
    return c.page_header(
        "Buoy", "The buoy",
        "A sealed housing on a printed float, a sensor pod on a line below, and a radio that "
        "talks to shore three times a day.")


# The exploded schematic: (class, label, sub-label). Parts are drawn apart (the resting, exploded
# state); on a view timeline each starts closed up by its own keyframes in theme/scenes.py, which
# share these class names. Not to scale, and labelled so.
_PARTS = (
    ("ex-a", "Antenna", "915 MHz LoRa"),
    ("ex-b", "Lid", "Cable glands"),
    ("ex-c", "Electronics housing", "4.4 in × 5 in, sealed"),
    ("ex-d", "Float", "Printed, holds it upright"),
    ("ex-e", "Sensor pod", "Temperature, turbidity"),
    ("ex-f", "Mooring", "Fixed, reef-safe"),
)

_SHAPES = {
    "ex-a": '<line x1="150" y1="30" x2="150" y2="120"/><circle cx="150" cy="26" r="5"/>',
    "ex-b": '<rect x="105" y="150" width="90" height="14" rx="3"/>'
            '<rect x="122" y="140" width="10" height="10"/><rect x="168" y="140" width="10" height="10"/>',
    "ex-c": '<rect x="112" y="196" width="76" height="92" rx="4"/>'
            '<line x1="100" y1="200" x2="200" y2="200"/>',
    "ex-d": '<path d="M40 330 H260 L232 380 H68 Z"/>',
    "ex-e": '<line x1="150" y1="380" x2="150" y2="440"/>'
            '<rect x="132" y="440" width="36" height="46" rx="6"/>',
    "ex-f": '<line x1="150" y1="486" x2="150" y2="560"/><rect x="118" y="560" width="64" height="18" rx="2"/>',
}
_LABEL_Y = {"ex-a": 60, "ex-b": 158, "ex-c": 242, "ex-d": 356, "ex-e": 464, "ex-f": 570}


def _schematic() -> str:
    parts = "".join(
        f'<g class="ex-part {cls}">{_SHAPES[cls]}'
        f'<text class="ex-label" x="290" y="{_LABEL_Y[cls]}">{name}</text>'
        f'<text class="ex-sub" x="290" y="{_LABEL_Y[cls] + 18}">{sub}</text></g>'
        for cls, name, sub in _PARTS)
    svg = (
        '<svg class="explode-svg" viewBox="0 0 470 600" role="img" '
        'aria-labelledby="explode-title"><title id="explode-title">Schematic of the S.C.O.U.T. '
        "buoy, top to bottom: antenna, lid with cable glands, sealed electronics housing, "
        "printed float at the waterline, sensor pod on a line below, fixed mooring.</title>"
        '<line class="ex-water" x1="0" y1="352" x2="272" y2="352"/>'
        f"{parts}</svg>")
    return c.section(
        '<div class="explode">'
        + c.head_block("What it is", "Sealed above, sensing below",
                       "The electronics stay dry above the waterline; one sensor of each type "
                       "hangs at a single point below.")
        + f'<figure class="explode-figure">{svg}'
        '<figcaption class="subtle">Schematic, not to scale.</figcaption></figure></div>',
        sid="build",
    )


def _glance() -> str:
    rows = "".join(f'<div class="spec-row"><dt>{label}</dt><dd>{value}</dd></div>'
                   for label, value, _, _ in SPEC)
    return c.section(
        c.head_block("At a glance", "The buoy in numbers")
        + f'<dl class="spec-block spec stack-6">{rows}</dl>'
        + f'<p class="subtle stack-4">Every value is the canonical one in the project\'s '
        f'<a href="{_REPO}/blob/main/docs/hub/facts.md">Knowledge Hub facts</a>. Targets are '
        "marked as targets; nothing here is a field measurement yet.</p>",
        cls="section-sm",
        sid="glance",
    )


# The 46-byte v5 packet in reading order: (name, bytes, what it carries). Grouped from the shore
# codec's struct format (shore/scout_shore/packet.py); test_site_buoy.py fails if the groups
# stop adding up to it field by field.
PACKET_FIELDS = (
    ("Version", 1, "which packet layout this is"),
    ("Buoy", 2, "which buoy sent it"),
    ("Time", 4, "when, in seconds, UTC"),
    ("Record", 4, "a counter, so gaps show"),
    ("Temperature", 2, "°C, to a hundredth"),
    ("Turbidity", 2, "raw optical reading"),
    ("Battery", 2, "millivolts"),
    ("Uptime", 4, "seconds since boot"),
    ("Events", 2, "what happened this cycle"),
    ("Health", 1, "sensor and storage state"),
    ("Audio", 1, "whether it recorded"),
    ("Firmware", 3, "version, major.minor.patch"),
    ("Reef sound", 14, "four band levels, NDSI, snaps, clipping"),
    ("Settings", 2, "a check that settings arrived"),
    ("CRC", 2, "drops a damaged packet"),
)


def _packet() -> str:
    cells = "".join(
        f'<li class="pk pk-b{size}" tabindex="0"><span class="pk-tip"><b>{name}</b> '
        f"{size} byte{'s' if size > 1 else ''} · {meaning}</span></li>"
        for name, size, meaning in PACKET_FIELDS)
    return c.section(
        c.head_block("What it sends", "46 bytes, three times a day",
                     "Raw audio never leaves the buoy. Each packet carries the latest reading "
                     "and a 14-byte summary of the reef's sound.")
        + '<figure class="packet reveal stack-7">'
        f'<ol class="packet-strip" aria-label="The 46 bytes of a packet, in order">{cells}</ol>'
        '<figcaption class="packet-caption">Point at or tab to a field.</figcaption></figure>'
        # On a phone a 1-byte field is a few pixels wide, too small to tap: the same fields as
        # a table are the equivalent control (WCAG 2.5.8).
        + '<details class="how-details stack-4"><summary>All 15 fields</summary>'
        + c.spec([(name, f"{size} B · {meaning}") for name, size, meaning in PACKET_FIELDS])
        + "</details>"
        + c.slot_divider().replace('<div class="wrap">', "<div>", 1),
        sid="packet",
    )


def _stability(ctx: SiteContext) -> str:
    """The stability stage (static/explorer/): pick a design, see it float in 3D, tilt it, read whether it comes back."""
    base = f"{ctx.base}assets/explorer/"
    return (
        '<div class="drawings sim">'
        '<div class="drawings-head reveal"><p class="eyebrow">Stability</p>'
        "<h2>Does it float upright?</h2>"
        '<p class="drawings-sub">Everything heavy sits above the waterline, so every design is '
        "floated in software before it is printed. Pick one, tilt it, and see whether it rights "
        "itself. "
        f'<a class="textlink" href="{base}index.html">Open full screen&nbsp;\u2197</a></p></div>'
        f'<link rel="stylesheet" href="{base}explorer.css">'
        f'<div class="xp" data-explorer data-base="{base}"></div>'
        f'<script defer src="{base}explorer.js"></script>'
        f'<script defer src="{base}explorer-ui.js"></script>'
        '<div class="xp-facts reveal"><p class="xp-facts-head">How we know</p><dl>'
        "<div><dt>3 mm</dt><dd>Each design\u2019s real CAD is filled with water in 3 mm cubes. The waterline "
        "sits where the water it displaces weighs as much as the buoy.</dd></div>"
        "<div><dt>5\u00b0</dt><dd>Then it is tilted in 5\u00b0 steps, from upright to upside down, to see "
        "which way the lift pushes at each angle.</dd></div>"
        "<div><dt>~1%</dt><dd>Checked against a plain cylinder, it matches draft and stiffness to about "
        "1%.</dd></div></dl></div>"
        '<div class="prose reveal">'
        '<details class="how-details"><summary>What it does not tell us yet</summary>'
        "<p>Many part masses are estimated from CAD, not weighed, and the model is still water "
        "only: no waves, wind or mooring pull. The 3D tilt shows direction; the curve gives the "
        "numbers. Every estimate is listed in the simulator\u2019s "
        f'<a class="textlink" href="{_REPO}/blob/main/mechanical/simulations/buoy-stability/README.md">README</a>.'
        "</p></details></div></div>"
    )



def _parts(ctx: SiteContext) -> str:
    return c.section(
        drawings.grid(ctx.base, eyebrow="How it is made", heading="The printed parts",
                      sub="John Ryan Myrdal's drawings for the floats, the electronics housing "
                          "and its cap, and the turbidity-sensor housing, printed in PETG."),
        cls="section-sm",
        sid="parts",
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
        _head()
        + _schematic()
        + _glance()
        + _packet()
        + c.section(_stability(ctx), cls="section-sm", sid="stability")
        + _parts(ctx)
        + _reading()
        + c.cta("Next", "The science behind the metrics",
                '<a class="btn btn-primary" href="../science/">Read the science</a>'
                f'<a class="btn" href="{CONSOLE_URL}">Open the console</a>')
    )
