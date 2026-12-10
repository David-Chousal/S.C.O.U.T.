"""About, told as four scenes (ADR-0021, revamp plan step 5): who builds S.C.O.U.T., why, the
team and its advisors, and where the project stands on its seven phases.

Budget: 600 words (``test_site_word_budget``). The phase dates are Linear's, mirrored in
docs/planning/team-timeline.md; change them there and here together.
"""

from __future__ import annotations

from datetime import date

from .. import assets, components as c, imagery
from ..context import SiteContext
from ..layout import REPO_URL

TITLE = "About · S.C.O.U.T."
DESCRIPTION = (
    "S.C.O.U.T. is a Santa Clara University Senior Design Capstone (2026–2027): a three-person "
    "team building a low-cost nearshore monitoring buoy, advised by Jes Kuczenski, Shoba Krishnan "
    "and Navid Shaghaghi."
)

# (name, role, disc, initials, hue, bio, linkedin, photo under assets/img/).
_TEAM = (
    ("David Chousal Cantu", "Software lead", "CSEN", "DC", 165,
     "The firmware on the buoy, the shore station that receives it, and the team console where "
     "the readings are read.",
     "https://www.linkedin.com/in/david-chousal-749010297", "team/david.jpg"),
    ("John Ryan Myrdal", "Field &amp; mechanical lead", "GENG", "JM", 32,
     "The float, the housing, the mooring and the deployment: every part that meets the ocean.",
     "https://www.linkedin.com/in/john-ryan-myrdal-33a292298/", "team/john.jpg"),
    ("Isabella Rodriguez", "Hardware lead", "ECEN", "IR", 210,
     "The circuit board, the power system and the sensor and radio electronics, built to run a "
     "year on battery in salt water.",
     "https://www.linkedin.com/in/isabellarodriguez17/", "team/isabella.jpg"),
)

# The faculty advisors (decision log 2026-10-09: Shoba Krishnan replaced Hoeseok Yang for ECEN).
_ADVISORS = (
    ("Jes Kuczenski", "General engineering"),
    ("Shoba Krishnan", "Electrical engineering"),
    ("Navid Shaghaghi", "Computer science &amp; engineering"),
)

# The first day of Phase 6, Hawaii live deployment. Home counts down to it.
HAWAII_START = date(2027, 3, 22)

# (number, name, start, end, state). State mirrors the phase's Linear project: "done", "active"
# or "planned"; the dates are its Linear window (they overlap where Linear's do).
PHASES = (
    (0, "Kickoff", date(2026, 8, 14), date(2026, 9, 20), "done"),
    (1, "Subsystem bring-up", date(2026, 9, 7), date(2026, 10, 23), "done"),
    (2, "System integration", date(2026, 10, 22), date(2026, 12, 6), "active"),
    (3, "Enclosure &amp; waterproofing", date(2026, 11, 30), date(2027, 1, 15), "planned"),
    (4, "Field prototype", date(2027, 1, 18), date(2027, 2, 26), "planned"),
    (5, "Hawaii prep", date(2027, 3, 1), date(2027, 3, 19), "planned"),
    (6, "Hawaii live deployment", HAWAII_START, date(2027, 5, 28), "planned"),
)
_AXIS_START, _AXIS_END = date(2026, 8, 1), date(2027, 6, 1)


def _hero(ctx: SiteContext) -> str:
    media = imagery.scene_photo(imagery.REEF_FLAT, imagery.REEF_FLAT_ALT, ctx.base, ctx.img_dir,
                                sizes=assets.SIZES_FULL, width=2400, height=1600)
    media = media.replace('loading="lazy"', 'loading="eager" fetchpriority="high"') if media \
        else assets.reef_atmosphere("sunlit", 140)
    return (
        # The sentinel marks a dark hero: the header floats clear over it, as on the other pages.
        '<section class="scene scene-full scene-top" id="top">'
        '<span class="hero-sentinel" aria-hidden="true"></span>'
        f'<div class="scene-media">{media}</div>'
        '<div class="scene-inner wrap"><div class="scene-text reveal">'
        '<p class="eyebrow">About · Santa Clara University</p>'
        "<h1>Built by three students, for the reef</h1>"
        '<p class="scene-line">A senior design capstone, 2026–27: one engineer each from '
        "electrical, mechanical and software, with a field deployment in Hawaii as the goal.</p>"
        "</div></div></section>"
    )


def _why() -> str:
    return c.section(
        '<div class="overview">'
        '<div class="overview-text reveal"><p class="eyebrow">Why</p>'
        '<p class="quote">“Where is the real gap in reef monitoring?”</p>'
        '<p class="lead">We put that to three NOAA coral-reef researchers. They pointed to the same '
        "place: affordable measurements in shallow nearshore water, where satellites lose "
        "accuracy and research moorings cost too much to leave in numbers. S.C.O.U.T. is built "
        "for that gap, with a modular payload so the same buoy can carry more than reef "
        "sensors.</p></div>"
        '<div class="reveal">'
        + c.spec([
            ("First mission", "Coral-reef health"),
            ("Target cost", "Under $5,000, an engineering target"),
            ("Autonomy", "Target: a year or more, unattended"),
            ("Depth", "2 to 8 m"),
            ("Shore link", "915 MHz LoRa, about 2 km line of sight"),
            ("Licence", f'Open source, MIT · <a href="{REPO_URL}">GitHub</a>'),
        ])
        + "</div></div>",
        sid="why",
    )


def _team(base: str) -> str:
    cards = "".join(
        c.member(name, role, disc, bio, initials, uid, hue, linkedin,
                 photo=f"{base}assets/img/{photo}")
        for uid, (name, role, disc, initials, hue, bio, linkedin, photo) in enumerate(_TEAM, 1))
    advisors = "".join(f'<li class="signal"><h3>{name}</h3><p>{dept}</p></li>'
                       for name, dept in _ADVISORS)
    return c.section(
        c.head_block("The team", "Three students, three disciplines",
                     "Each leads the part of the system in their field.")
        + f'<div class="team stack-7">{cards}</div>'
        '<p class="eyebrow stack-7">Faculty advisors</p>'
        f'<ul class="signals stack-4">{advisors}</ul>'
        '<p class="subtle stack-6">Santa Clara University · School of Engineering · Senior Design '
        "Capstone, 2026–27</p>",
        cls="section-sm", sid="team",
    )


def current_phase() -> tuple[int, str]:
    """The phase in progress (Linear's state), for the roadmap's line."""
    n, name, *_ = next(p for p in PHASES if p[4] == "active")
    return n, name


def _x(d: date, width: float) -> float:
    span = (_AXIS_END - _AXIS_START).days
    return round(min(max((d - _AXIS_START).days, 0), span) / span * width, 1)


def timeline(today: date) -> str:
    """The seven phases as bars on one time axis, drawn in currentColor like the Buoy dial: done
    phases solid, the one in progress in the accent, planned ones as outlines, and a line at
    today. The phase dates overlap where Linear's do."""
    w, row = 320, 38
    rows, marks = "", ""
    nx = _x(today, w) if _AXIS_START <= today <= _AXIS_END else None
    for i, (n, name, start, end, state) in enumerate(PHASES):
        y = 28 + i * row
        x0, x1 = _x(start, w), _x(end, w)
        label_cls = ' class="a"' if state == "active" else ""
        bar = {
            "done": f'<rect x="{x0}" y="{y + 7}" width="{x1 - x0}" height="8" rx="4" fill-opacity=".55"/>',
            "active": f'<rect class="a" x="{x0}" y="{y + 7}" width="{x1 - x0}" height="8" rx="4" fill="currentColor"/>',
            "planned": f'<rect x="{x0 + 0.5}" y="{y + 7.5}" width="{x1 - x0 - 1}" height="7" rx="3.5" '
                       'fill="none" stroke="currentColor" stroke-opacity=".5"/>',
        }[state]
        rows += f'<text x="0" y="{y}"{label_cls}>{n} · {name}</text>{bar}'
        if nx is not None:   # today, across the bars only, so it never strikes through a name
            marks += f'<line x1="{nx}" x2="{nx}" y1="{y + 4}" y2="{y + 18}"/>'
    base = 28 + len(PHASES) * row - 10
    ticks = "".join(
        f'<text x="{_x(d, w)}" y="{base + 16}" text-anchor="{a}">{d:%b}</text>'
        for d, a in ((date(2026, 8, 1), "start"), (date(2026, 11, 1), "middle"),
                     (date(2027, 2, 1), "middle"), (date(2027, 5, 1), "middle")))
    years = (f'<text x="0" y="{base + 30}" fill-opacity=".7">2026</text>'
             f'<text x="{_x(date(2027, 1, 1), w)}" y="{base + 30}" fill-opacity=".7">2027</text>')
    now = ""
    if nx is not None:
        now = (f'<g class="a" stroke="currentColor" stroke-width="1.5">{marks}</g>'
               f'<text class="a" x="{nx}" y="8" text-anchor="middle">Today</text>')
    label = ("Seven phases from August 2026 to May 2027: Phases 0 and 1 complete, Phase 2 in "
             "progress, Phases 3 to 6 planned, ending with the Hawaii live deployment from 22 March "
             "to 28 May 2027.")
    return (
        f'<figure class="roadmap plot reveal" role="img" aria-label="{label}"><div aria-hidden="true">'
        f'<svg viewBox="0 0 {w} {base + 36}" fill="currentColor" stroke-width="1">'
        f'<line x1="0" x2="{w}" y1="{base}" y2="{base}" stroke="currentColor" stroke-opacity=".2"/>'
        f"{rows}{ticks}{years}{now}</svg></div></figure>"
    )


def _roadmap(today: date | None = None) -> str:
    today = today or date.today()
    n, name = current_phase()
    return c.section(
        '<div class="overview">'
        '<div class="overview-text reveal"><p class="eyebrow">Roadmap</p>'
        "<h2>From a campus bench to a reef in Hawaii</h2>"
        f'<p class="lead">Seven phases, August 2026 to May 2027. In progress: Phase {n}, '
        f"{name.lower()}.</p>"
        '<p class="stack-5"><a class="textlink" href="../updates/">What has happened so far</a></p>'
        "</div>"
        f"{timeline(today)}</div>",
        sid="roadmap",
    )


def body(ctx: SiteContext) -> str:
    return (
        _hero(ctx) + _why() + _team(ctx.base) + _roadmap()
        + c.cta("Open source", "The project is open source under the MIT License",
                f'<a class="btn btn-primary" href="{REPO_URL}">View on GitHub</a>'
                '<a class="btn" href="../updates/">Read the updates</a>')
    )
