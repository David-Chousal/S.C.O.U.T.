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


# Kept newest first by sorting, so an entry can be added anywhere in the list.
ENTRIES = tuple(sorted((
    Update(date(2026, 12, 5), "108 readings sent, 108 received",
           "The whole chain now works on the bench: sensors on the buoy's board, the LoRa radio, "
           "the shore station and the team console. In a loss test the board sent 108 readings "
           "to the shore station, and every one arrived while it was listening. Next: the "
           "radio's power draw, then its range outdoors.",
           imagery.OCEAN_SURFACE.file, imagery.OCEAN_SURFACE_ALT,
           "docs/hub/journal/2026-12-04.md, 2026-12-05.md (SCO-155)"),
    Update(date(2026, 11, 17), "From the board to the screen",
           "For the first time a reading made the whole trip on the bench: from the buoy's board "
           "over the LoRa radio to the shore station, then over WiFi to the team console. All 16 "
           "test messages arrived, and breathing on the leak sensor raised an alarm on the "
           "console. Loss over a longer run and range came next.",
           imagery.KELP.file, imagery.KELP_ALT,
           "docs/hub/journal/2026-11-17.md (RR-32)"),
    Update(date(2026, 11, 15), "A first look at murky water",
           "The turbidity sensor, which judges how clear the water is, took its first readings. "
           "Coffee read 16% lower than clear tap water, the direction expected for murkier "
           "water. Coffee is mostly dye, though, so a test with particles in the water, such as "
           "milk or flour, still has to confirm it.",
           "update-turbidity-drawing.jpg", "An engineering drawing of the turbidity sensor's "
           "housing, drawn in white lines on black: top, side and end views with dimensions.",
           "docs/hub/journal/2026-11-15.md (RR-31)"),
    Update(date(2026, 11, 6), "Two floats in the water, one kept",
           "Both printed floats went into salt water. The straight-sided one sat where the model "
           "predicted, while the mushroom rode more than an inch high and was set aside. Tilted "
           "over, the straight float came back upright on its own. Every design since keeps its "
           "straight sides, now with lifting loops and fins (right).",
           "update-float-choice.jpg", "Two renders side by side at the waterline: on the left "
           "the dome-shaped mushroom float, on the right Test Assembly 10, a straight-sided float "
           "with four lifting loops and fins around its base.",
           "decision-log 2026-11-02 (RR-21), 2026-11-06 (RR-29); docs/hub/journal/2026-11-03.md; "
           "mechanical/cad/floatation/test-assembly-10.md"),
    Update(date(2026, 10, 25), "A reef's sound in 14 bytes",
           "The buoy cannot send audio over its radio, so it will send a 14-byte summary of each "
           "minute it records. Checked against 38 published reef recordings, the summary moves "
           "with the full analysis done on shore: close enough to follow a reef's sound between "
           "visits to collect the audio.",
           "update-spectrogram.jpg", "A spectrogram of reef sound from Sesoko Island, Okinawa: "
           "dense bright streaks high up, quieter calls below.",
           "ADR-0010; docs/analysis/acoustic-summary-validation.md"),
    Update(date(2026, 10, 29), "First power-up on the bench",
           "The buoy's main board was switched on for the first time, with its water-temperature "
           "probe, its leak sensor and its clock. All five bring-up checks passed. Its power draw "
           "and the clock's backup battery were not tested yet.",
           "update-housing-drawing.jpg", "An engineering drawing of the buoy's electronics "
           "housing in white lines on black: a flanged tube in side view and in perspective.",
           "docs/hub/journal/2026-11-03.md (RR-25, 2026-10-29)"),
    Update(date(2026, 10, 14), "One printed float",
           "With the solar panel gone, the buoy was redesigned around a single 3D-printed float "
           "wrapped around the electronics housing, replacing foam-filled wedges and a weighted "
           "stem. It is cheaper and simpler to build. The team printed it in two shapes to "
           "compare: this dome-shaped \u201cmushroom\u201d and a plainer, straight-sided float.",
           "update-printed-float.jpg", "A render of a 3D-printed buoy float with a dome-shaped "
           "mushroom profile, sitting at the waterline.",
           "decision-log 2026-10-14; docs/hub/journal/2026-10-14.md, 2026-10-23-weekly.md; "
           "docs/engineering/test-session-log-2026-11-02.md (the regular and mushroom floats)"),
    Update(date(2026, 10, 7), "Batteries only, no solar panel",
           "The faculty advisors confirmed the buoy will run on batteries alone, with no solar "
           "panel: two lithium D cells for margin, and every sensor on one 3.3-volt supply. The "
           "goal is a buoy that runs for a year on those two cells.",
           imagery.SPONGE.file, imagery.SPONGE_ALT,
           "decision-log 2026-10-07; docs/hub/journal/2026-10-05.md, 2026-10-07.md"),
    Update(date(2026, 9, 29), "It would have floated upside down",
           "A stability model built from the CAD drawings found a problem: the buoy as designed "
           "would float just as happily upside down. The fix was a 24-inch weighted arm under "
           "the float, which the model showed rights it from any angle. A simpler design later "
           "made the arm unnecessary.",
           "update-v6-arm.jpg", "A render of an earlier buoy design: a short cylindrical float "
           "at the waterline with a long weighted arm hanging below it.",
           "docs/hub/journal/2026-09-29.md; decision-log (no lead ballast)"),
    Update(date(2026, 9, 25), "Dropped, and not a dent",
           "A printed section of the float was dropped in a test and showed no deformation, and "
           "computer stress checks of the slimmer design all passed, so the team closed its "
           "impact-survival task. One finding: the foam filling is needed for strength in the "
           "5-metre pressure test.",
           "update-wedge-assembly.jpg", "A render of the buoy design of September 2026: a "
           "wide float built from printed wedges, with a tapered base, at the waterline.",
           "docs/hub/journal/2026-09-25.md"),
    Update(date(2026, 9, 12), "A week underwater, and a slow leak",
           "The turbidity sensor's housing came out of about a week underwater with water "
           "inside. It had been sealed with a 3D-printed ring as a shortcut, and still kept most "
           "of the water out for most of the week. Further soak tests wait for real, "
           "store-bought sealing rings.",
           imagery.ANTHIAS.file, imagery.ANTHIAS_ALT,
           "docs/hub/journal/2026-09-12.md"),
    Update(date(2026, 8, 29), "The shackle would fail first",
           "Computer stress tests put the design through survival-level waves, current and "
           "wind, five metres of water pressure and a sudden jerk on its mooring line. The "
           "structure passed every case. The team's summary: the metal shackle on the line "
           "would fail before the buoy does.",
           "update-fea.jpg", "A computer stress plot of a round float section: mostly blue, "
           "with green where a side load presses on its wall.",
           "docs/hub/journal/2026-08-29.md, 2026-08-31-scout-weekly.md"),
    Update(date(2026, 8, 17), "Three sensors, and why not oxygen",
           "The first buoy will measure water temperature, murkiness and underwater sound. "
           "Dissolved oxygen was left out: NOAA has largely stopped using it for reef "
           "monitoring, because a reading at one point says little about a whole reef. It would "
           "also cost more, draw more power and foul faster.",
           "update-v1.jpg", "A render of the first buoy concept: a flat, wide disc float at the "
           "waterline with a small stem below.",
           "decision-log 2026-08-17"),
    Update(date(2026, 8, 14), "A platform, not a one-off buoy",
           "S.C.O.U.T. starts with its scope: one low-cost buoy design that can carry many "
           "sensors, with coral-reef health as its first job. The team picks its board and radio, "
           "an Adafruit Feather M0 with a 915 MHz LoRa module, and plans a field deployment in "
           "Hawaii in spring 2027.",
           imagery.RAJA_AMPAT.file, imagery.RAJA_AMPAT_ALT,
           "ADR-0001; decision-log 2026-08-14"),
), key=lambda u: u.day, reverse=True))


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
