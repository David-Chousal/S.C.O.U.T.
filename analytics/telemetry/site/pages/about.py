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

# (number, name, start, end): each phase's Linear window (they overlap where Linear's do). Its
# state is not stored: it follows the calendar (see phase_states).
PHASES = (
    (0, "Kickoff", date(2026, 8, 14), date(2026, 9, 20)),
    (1, "Subsystem bring-up", date(2026, 9, 7), date(2026, 10, 23)),
    (2, "System integration", date(2026, 10, 22), date(2026, 12, 6)),
    (3, "Enclosure &amp; waterproofing", date(2026, 11, 30), date(2027, 1, 15)),
    (4, "Field prototype", date(2027, 1, 18), date(2027, 2, 26)),
    (5, "Hawaii prep", date(2027, 3, 1), date(2027, 3, 19)),
    (6, "Hawaii live deployment", HAWAII_START, date(2027, 5, 28)),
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
        # No closing affiliation line: the hero already says Santa Clara and the capstone.
        f'<ul class="signals stack-4">{advisors}</ul>',
        cls="section-sm", sid="team",
    )


def phase_states(today: date) -> dict[int, str]:
    """Each phase's state on ``today`` (David, 2026-12-11: "the current phase is the one we're
    on, the previous should be done"). The current phase is the latest one to have started;
    every earlier phase is done and every later one planned, so an overrun or a gap between
    windows never leaves two phases, or none, in progress. Before kickoff all are planned; after
    the last window closes all are done."""
    started = [n for n, _, start, _ in PHASES if start <= today]
    if today > PHASES[-1][3]:
        return {n: "done" for n, *_ in PHASES}
    current = started[-1] if started else None
    return {n: ("planned" if current is None or n > current else "now" if n == current else "done")
            for n, *_ in PHASES}


def current_phase(today: date) -> tuple[int, str] | None:
    """The phase in progress on ``today``, for the roadmap's line; None before or after."""
    states = phase_states(today)
    return next(((n, name) for n, name, *_ in PHASES if states[n] == "now"), None)


def _x(d: date) -> str:
    """A date on the roadmap's 0–1000 axis, clamped to it."""
    span = (_AXIS_END - _AXIS_START).days
    return f"{min(max((d - _AXIS_START).days, 0), span) / span * 1000:g}"


def _months() -> list[date]:
    """The first of each month on the axis, August 2026 to June 2027."""
    months, d = [], _AXIS_START
    while d <= _AXIS_END:
        months.append(d)
        d = date(d.year + d.month // 12, d.month % 12 + 1, 1)
    return months


def timeline(today: date) -> str:
    """The seven phases as a strip chart, the same system as Home's day (David, 2026-12-11: the
    first drawing was mono labels over loose capsules and a broken today line). Each row is a
    phase: its name, number, Linear window and state as text, and its window as a bar on a
    shared month grid; done bars are muted, the one in progress is the accent, planned ones are
    light. One line marks today through every row. The windows overlap where Linear's do."""
    grid = [_x(m) for m in _months()]
    now = _x(today) if _AXIS_START <= today <= _AXIS_END else None
    rows = ""
    states = phase_states(today)
    for n, name, start, end in PHASES:
        state = states[n]
        bar = (f'<g class="rm-{state}" stroke-width="10"><line x1="{_x(start)}" '
               f'x2="{_x(end)}" y1="50" y2="50"/></g>')
        if now is not None:
            bar += f'<g class="rm-today" stroke-width="1.5"><line x1="{now}" x2="{now}" y1="0" y2="100"/></g>'
        cls = ' class="chart-row is-now"' if state == "now" else ' class="chart-row"'
        rows += (f"<li{cls}><div class=\"chart-label\"><h3>{name}</h3>"
                 f'<p class="micro-mono">{n:02d} · {start:%b} {start.day} – {end:%b} {end.day} · '
                 f"{state}</p></div>{c.chart_strip(grid, bar)}</li>")
    months = "".join(f"<span>{m:%b}</span>" for m in _months())
    today_note = (f'<p class="micro-mono chart-now stack-4">Today, {today.day} {today:%B %Y}</p>'
                  if now is not None else "")
    return (
        '<figure class="chart roadmap stack-7 reveal">'
        f'<ol class="chart-rows">{rows}</ol>'
        f'<div class="micro-mono chart-axis" aria-hidden="true"><span>2026–27</span>'
        f"<div>{months}</div></div>{today_note}</figure>"
    )


def _roadmap(today: date | None = None) -> str:
    today = today or date.today()
    current = current_phase(today)
    lead = "Seven phases, August 2026 to May 2027."
    if current:
        lead += f" In progress: Phase {current[0]}, {current[1].lower()}."
    return c.section(
        c.head_block("Roadmap", "From a campus bench to a reef in Hawaii", lead)
        + '<p class="stack-5"><a class="textlink" href="../updates/">What has happened so far</a></p>'
        + timeline(today),
        sid="roadmap",
    )


def body(ctx: SiteContext) -> str:
    return (
        _hero(ctx) + _why() + _team(ctx.base) + _roadmap()
        + c.cta("Open source", "The project is open source under the MIT License",
                f'<a class="btn btn-primary" href="{REPO_URL}">View on GitHub</a>'
                '<a class="btn" href="../updates/">Read the updates</a>')
    )
