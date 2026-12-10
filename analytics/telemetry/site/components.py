"""Reusable presentational fragments shared across the authored pages.

Pure string builders — no state. Kept deliberately small; page-specific composition lives in
the ``pages`` package.
"""

from __future__ import annotations

import html
import re

from . import assets


def section(inner: str, *, cls: str = "", sid: str | None = None, wrap: str = "wrap") -> str:
    idattr = f' id="{sid}"' if sid else ""
    classes = ("section " + cls).strip()
    body = f'<div class="{wrap}">{inner}</div>' if wrap else inner
    return f'<section class="{classes}"{idattr}>{body}</section>'



SCENE_LINE_WORDS = 40   # ADR-0021 §3: one line of about 40 words, never a paragraph block
_SCENE_LAYOUTS = ("split", "full")
_SCENE_SIDES = ("start", "end")


def scene(*, eyebrow: str, title: str, media: str, line: str = "", action: str = "",
          layout: str = "split", side: str = "start", sid: str | None = None) -> str:
    """One scene (ADR-0021 §3): a visual, an eyebrow, a headline, an optional line and an
    optional key. ``layout`` is ``split`` (visual beside the text on white) or ``full`` (text
    over a full-bleed visual, the dark image treatment); ``side`` puts the text at the start or
    the end. Strings are trusted page copy, as everywhere in this module."""
    if layout not in _SCENE_LAYOUTS:
        raise ValueError(f"scene layout must be one of {_SCENE_LAYOUTS}, not {layout!r}")
    if side not in _SCENE_SIDES:
        raise ValueError(f"scene side must be one of {_SCENE_SIDES}, not {side!r}")
    if not media:
        raise ValueError("a scene needs a visual (ADR-0021 §3)")
    words = len(re.sub(r"<[^>]+>", " ", line).split())
    if words > SCENE_LINE_WORDS:
        raise ValueError(f"a scene line is at most {SCENE_LINE_WORDS} words, not {words}")
    idattr = f' id="{sid}"' if sid else ""
    line_html = f'<p class="scene-line">{line}</p>' if line else ""
    action_html = f'<div class="scene-action">{action}</div>' if action else ""
    plain = html.escape(html.unescape(re.sub(r"<[^>]+>", "", title)), quote=True)
    text = (f'<div class="scene-text reveal"><p class="eyebrow">{eyebrow}</p>'
            f'<h2 class="fx-fill" data-text="{plain}">{title}</h2>'
            f"{line_html}{action_html}</div>")
    visual = f'<div class="scene-media">{media}</div>'
    # Split: the visual is a grid track beside the text. Full: it sits behind the whole section.
    inner = f"{visual}{text}" if layout == "split" else text
    behind = visual if layout == "full" else ""
    return (f'<section class="scene scene-{layout} scene-{side}"{idattr}>{behind}'
            f'<div class="scene-inner wrap">{inner}</div></section>')


def video_loop(name: str, *, base: str, label: str, width: int, height: int) -> str:
    """A muted, looping, self-hosted video (ADR-0021 §1), from ``scripts/encode_site_video.py``.

    It never autoplays from the markup: ``assets/js/loop.js`` plays it while it is on screen,
    pauses it off screen, reveals the pause key, and leaves the poster alone under reduced
    motion. Without JavaScript the reader sees the poster. ``label`` describes the scene for
    assistive tech, as an image's alt text would."""
    src = f"{base}assets/video/{html.escape(name)}"
    return (
        f'<figure class="loop" data-loop>'
        f'<video muted loop playsinline preload="none" poster="{src}-poster.webp" '
        f'width="{width}" height="{height}" aria-label="{html.escape(label)}">'
        f'<source src="{src}.webm" type="video/webm; codecs=av01.0.08M.08">'
        f'<source src="{src}.mp4" type="video/mp4"></video>'
        '<button class="loop-key" type="button" aria-pressed="false" hidden>'
        '<span class="loop-key-label">Pause video</span></button>'
        f'<script defer src="{base}assets/js/loop.js"></script></figure>'
    )

def head_block(eyebrow: str, title: str, lead: str | None = None, *, cls: str = "reveal") -> str:
    lead_html = f'<p class="lead">{lead}</p>' if lead else ""
    return (
        f'<div class="head-block {cls}"><p class="eyebrow">{eyebrow}</p>'
        f"<h2>{title}</h2>{lead_html}</div>"
    )


def cta(kicker: str, title: str, buttons: str) -> str:
    """The page's closing call: a centred headline and its keys on the page ground, no box."""
    return section(
        '<div class="cta center">'
        f'<p class="eyebrow">{kicker}</p>'
        f'<h2 class="cta-title">{title}</h2>'
        f'<div class="btn-row stack-6">{buttons}</div></div>',
        cls="section-sm",
    )


def page_header(eyebrow: str, title: str, lead: str) -> str:
    return (
        '<section class="page-head"><div class="wrap">'
        f'<p class="eyebrow">{eyebrow}</p><h1>{title}</h1>'
        f'<p class="lead">{lead}</p></div></section>'
    )


def feature_card(glyph_name: str, kicker: str, title: str, body: str, *, cls: str = "") -> str:
    return (
        f'<article class="card hoverable reveal {cls}">'
        f'{assets.glyph(glyph_name)}<div>'
        f'<p class="kicker">{kicker}</p><h3>{title}</h3><p>{body}</p>'
        "</div></article>"
    )


def feature_plain(glyph_name: str, kicker: str, title: str, body: str, *, cls: str = "") -> str:
    """A signal descriptor with no card chrome — glyph, kicker, title, body straight on the page."""
    return (
        f'<div class="feature-plain reveal {cls}">'
        f"{assets.glyph(glyph_name)}"
        f'<p class="kicker">{kicker}</p><h3>{title}</h3><p>{body}</p>'
        "</div>"
    )


_CHEVRON_L = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
              'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
              '<path d="M15 18l-6-6 6-6"/></svg>')
_CHEVRON_R = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
              'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
              '<path d="M9 18l6-6-6-6"/></svg>')


def carousel(slides: str, *, label: str, cls: str = "") -> str:
    """A scroll-snap carousel around pre-rendered slide HTML.

    Progressive enhancement: without JS the track is still a horizontally scrollable,
    snapping strip. ``assets/js/carousel.js`` adds the arrows' behaviour and the dots
    (dots are injected by the script so they always match the real slide count)."""
    return (
        f'<div class="carousel reveal {cls}" data-carousel>'
        '<div class="carousel-viewport">'
        f'<button class="carousel-arrow carousel-prev" type="button" '
        f'aria-label="Previous">{_CHEVRON_L}</button>'
        f'<div class="carousel-track" role="group" aria-roledescription="carousel" '
        f'aria-label="{html.escape(label)}">{slides}</div>'
        f'<button class="carousel-arrow carousel-next" type="button" '
        f'aria-label="Next">{_CHEVRON_R}</button>'
        "</div>"
        '<div class="carousel-dots" role="group" aria-label="Choose slide"></div>'
        "</div>"
    )


def steps(items: list[tuple[str, str]]) -> str:
    inner = "".join(
        f'<div class="step reveal"><h3>{t}</h3><p>{b}</p></div>' for t, b in items
    )
    return f'<div class="steps">{inner}</div>'


def spec(pairs: list[tuple[str, str]]) -> str:
    rows = "".join(
        f'<div class="spec-row reveal"><dt>{dt}</dt><dd>{dd}</dd></div>' for dt, dd in pairs
    )
    return f'<dl class="spec">{rows}</dl>'


def member(name: str, role: str, disc: str, bio: str, initials: str, uid: int, hue: int,
           linkedin: str, photo: str | None = None) -> str:
    avatar = assets.avatar_photo(photo, name) if photo else assets.avatar(initials, uid, hue)
    # The whole card is the link to the member's LinkedIn. The icon is a decorative span (no
    # nested <a>); it changes colour on card hover/focus via .member:hover .member-linkedin.
    return (
        f'<a class="member reveal" href="{linkedin}" aria-label="{html.escape(name)} on LinkedIn">'
        '<div class="member-top">'
        f"{avatar}"
        f'<span class="member-linkedin">{assets.social_icon("linkedin")}</span>'
        "</div>"
        f'<span class="disc">{disc}</span>'
        f'<h3>{name}</h3><p class="role">{role}</p><p>{bio}</p>'
        "</a>"
    )


def data_table(caption: str, headers: list[str], rows: list[list[str]], *, num_cols: set[int] = frozenset()) -> str:
    head = "".join(f"<th>{html.escape(h)}</th>" for h in headers)
    body_rows = []
    for row in rows:
        cells = "".join(
            f'<td class="{"num" if i in num_cols else ""}">{html.escape(str(c))}</td>'
            for i, c in enumerate(row)
        )
        body_rows.append(f"<tr>{cells}</tr>")
    return (
        '<div class="table-scroll reveal"><table class="data">'
        f"<caption>{html.escape(caption)}</caption>"
        f"<thead><tr>{head}</tr></thead><tbody>{''.join(body_rows)}</tbody></table></div>"
    )


def slot_divider(days: int = 7) -> str:
    """The slot rule as a section divider: the transmit schedule only — every tick hollow, because
    an authored page never implies that a packet arrived (docs/engineering/design-system.md)."""
    n = days * 3
    ticks = "".join(
        f'<rect class="tick sched" x="{(i + 0.5) / n * 1000 - 3:.1f}" y="6" width="6" height="28"/>'
        for i in range(n))
    return (
        '<div class="wrap"><div class="slot-divider" role="img" aria-label="Transmit schedule: '
        'three slots a day, at 00:10, 08:10 and 16:10 UTC">'
        '<svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
        f'<line class="base" x1="0" y1="20" x2="1000" y2="20"/>{ticks}</svg>'
        '<span class="micro-mono" aria-hidden="true">00:10 · 08:10 · 16:10 UTC</span></div></div>'
    )


def data_path() -> str:
    """The buoy → shore → dashboard data path. Used by the Buoy page (Home has its own one-line path) so the two
    can never drift. Values track docs/hub/facts.md (Communications & data · Sensing)."""
    body = steps([
        ("Sense", "The buoy wakes about every 30 minutes, reads water temperature and battery "
                  "voltage, samples turbidity less often, and returns to sleep."),
        ("Store", "Each wake appends one row to an on-board CSV log, timestamped in UTC. Raw data "
                  "never leaves the buoy: the full archive, audio included, stays in on-board "
                  "storage and is retrieved by hand."),
        ("Transmit", "Three times a day, at 00:10, 08:10 and 16:10 UTC, the buoy sends its latest "
                     "reading to shore as a 46-byte packet over a 915 MHz LoRa link, roughly 2 km "
                     "line of sight. No cellular service or internet is used at the buoy."),
        ("Publish", "On shore, an ESP32-S3 base station receives each packet and forwards it "
                    "over WiFi. The telemetry pipeline validates it, runs quality control and NOAA "
                    "Coral Reef Watch thermal-stress metrics, and regenerates this dashboard, "
                    "using only the Python standard library."),
    ])
    return section(
        head_block("How it works", "The data path")
        + f'<div class="stack-7">{body}</div>',
        cls="section-sm",
        sid="how",
    )
