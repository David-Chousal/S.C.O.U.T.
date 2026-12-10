"""Updates: the project's milestones, newest first (ADR-0021 §4, revamp plan step 5).

About S.C.O.U.T. as a project and a platform, not one buoy's diary: each entry is a date, an
image, a headline and at most 60 words, at most one a week, written for the public. Every entry
is a fact recorded in the Knowledge Hub (the source is named beside it). No buoy data and no buoy
status (ADR-0020 §9). Home shows the three newest as tiles.

An entry's image is S.C.O.U.T.'s own figure where one exists (a CAD render, a spectrogram) or an
image-bank photograph that does not show the buoy (ADR-0021 §5); the photographs are credited on
the Credits page.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from .. import assets, components as c, imagery
from ..context import SiteContext

TITLE = "Updates · S.C.O.U.T."
DESCRIPTION = ("Milestones from S.C.O.U.T., a low-cost nearshore monitoring buoy built as a Santa "
               "Clara University senior design capstone, newest first.")

ENTRY_WORDS = 60          # ADR-0021 §4
_SIZES = "(min-width:1088px) 520px, 100vw"
_SIZES_TILE = "(min-width:1088px) 340px, (min-width:640px) 50vw, 100vw"


@dataclass(frozen=True)
class Update:
    day: date
    title: str
    text: str
    image: str            # basename under assets/img/, a 3:2 JPEG with AVIF and WebP siblings
    alt: str
    source: str           # where the fact is recorded, for whoever edits this list


ENTRIES = (
    Update(date(2026, 12, 5), "108 readings sent, 108 received",
           "The whole chain now works on the bench: sensors on the buoy's board, the LoRa radio, "
           "the shore station and the team console. In a loss test the board sent 108 readings "
           "to the shore station, and every one arrived while it was listening. Next: the "
           "radio's power draw, then its range outdoors.",
           imagery.OCEAN_SURFACE.file, imagery.OCEAN_SURFACE_ALT,
           "docs/hub/journal/2026-12-04.md, 2026-12-05.md (SCO-155)"),
    Update(date(2026, 11, 6), "It rights itself",
           "Tilted over in a test, the buoy came back upright on its own: the first check of "
           "the float's shape. The same week the first sealed housing let water in, so the "
           "electronics are now sealed in with epoxy instead of an O-ring.",
           "update-ta10.jpg", "A render of the buoy's current design: a grey float with four "
           "lifting eyes and S.C.O.U.T. moulded into its side, on a dark ground.",
           "docs/hub/journal/2026-11-06.md (RR-29, RR-23); decision-log 2026-11-20"),
    Update(date(2026, 10, 25), "A reef's sound in 14 bytes",
           "The buoy cannot send audio over its radio, so it will send a 14-byte summary of each "
           "minute it records. Checked against 38 published reef recordings, the summary moves "
           "with the full analysis done on shore: close enough to follow a reef's sound between "
           "visits to collect the audio.",
           "update-spectrogram.jpg", "A spectrogram of reef sound from Sesoko Island, Okinawa: "
           "dense bright streaks high up, quieter calls below.",
           "ADR-0010; docs/analysis/acoustic-summary-validation.md"),
    Update(date(2026, 8, 14), "A platform, not a one-off buoy",
           "S.C.O.U.T. starts with its scope: one low-cost buoy design that can carry many "
           "sensors, with coral-reef health as its first job. The team picks its board and radio, "
           "an Adafruit Feather M0 with a 915 MHz LoRa module, and plans a field deployment in "
           "Hawaii in spring 2027.",
           imagery.RAJA_AMPAT.file, imagery.RAJA_AMPAT_ALT,
           "ADR-0001; decision-log 2026-08-14"),
)


def anchor(u: Update) -> str:
    return u.day.isoformat()


def _when(u: Update) -> str:
    return f'<time datetime="{anchor(u)}">{u.day.day} {u.day:%B %Y}</time>'


def _image(u: Update, base: str, sizes: str) -> str:
    return assets.picture(
        f'<img src="{base}assets/img/{u.image}" alt="{u.alt}" loading="lazy" decoding="async" '
        'width="1200" height="800">', sizes)


def tiles(base: str, count: int = 3) -> str:
    """The newest entries as tiles, each a link to its place on the Updates page (Home)."""
    return '<div class="tiles">' + "".join(
        f'<a class="tile reveal" href="{base}updates/#{anchor(u)}">{_image(u, base, _SIZES_TILE)}'
        f'<p class="eyebrow">{_when(u)}</p><h3>{u.title}</h3></a>' for u in ENTRIES[:count]
    ) + "</div>"


def body(ctx: SiteContext) -> str:
    entries = "".join(
        f'<article class="update reveal" id="{anchor(u)}">{_image(u, ctx.base, _SIZES)}'
        f'<div><p class="eyebrow">{_when(u)}</p><h2>{u.title}</h2><p class="stack-3">{u.text}</p>'
        "</div></article>" for u in ENTRIES)
    return (
        c.page_header("Updates", "What S.C.O.U.T. has done so far",
                      "Milestones from the project, newest first: tests passed, decisions made, "
                      "and the road to Hawaii.")
        + c.section(f'<div class="updates">{entries}</div>', cls="section-sm", sid="updates")
        + c.cta("Where it stands", "Seven phases, from the bench to Hawaii",
                '<a class="btn btn-primary" href="../about/#roadmap">See the roadmap</a>')
    )
