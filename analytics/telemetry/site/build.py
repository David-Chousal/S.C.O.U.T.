"""Assemble the full static site from a telemetry report.

Layout emitted into ``out_dir``::

    index.html                 Home
    buoy/index.html            The buoy (was technology/, which now forwards here)
    science/index.html         Methodology
    updates/index.html         Milestones, newest first
    about/index.html           Team & story
    analytics/, fleet/         forwarding pages to the console (the data moved there 2026-10-30)
    site.webmanifest           name, ground colour and home-screen icon
    credits/index.html         Photographers, data, software and type
    assets/…                   copied static assets (fonts, images)

Every page is self-contained. The live data is shown only in the team console
(``console.scoutscu.com``), where guests can sign in to read it.
"""

from __future__ import annotations

import json
import shutil
from datetime import datetime, timezone
from pathlib import Path

from . import components, layout
from .layout import CONSOLE_URL
from .context import SiteContext
from .theme.tokens import DAY_GROUND
from .pages import about, buoy, credits, home, science, updates

_STATIC = Path(__file__).parent / "static"

# Retired page → the console page that replaced it (ADR-0020 §10).
_FORWARDS = {"analytics": "/dashboard/", "fleet": "/fleet/"}
# Renamed site page → its new slug (ADR-0021 §6).
_RENAMED = {"technology": "buoy"}

# Docs bundled into the chat assistant's knowledge, in priority order: the plain-language
# brief (never cut, because the caps drop most of the rest) and the Hub (the current source of truth) first, then core sensor/schema/decision
# reference, then deep methodology docs last. Relative to the repo root; missing files skipped.
#
# The caps are sized for Groq's FREE-tier rate limit, not the model's context window. The whole
# knowledge base (~29k tokens) blows past the ceiling, so every request 429s. That ceiling is
# now 8k tokens/minute (it was 12k; Groq tightened it), and the context is re-sent on every
# question, so it sets the per-question cost directly: ~2.2k tokens of context + system prompt
# + turns + the reply reservation lands near ~2.9k, giving roughly 2-3 questions a minute across
# ALL visitors to the public site -- the limit is per-organization, not per-user.
# Lowest-priority docs fall off the end first when the total cap bites, so the essentials always
# survive. If the account moves to a paid Groq tier, these caps can be raised well past this.
_CHAT_BRIEF = "docs/overview/project-brief.md"
_CHAT_DOCS = (
    _CHAT_BRIEF,
    "docs/hub/facts.md",
    "docs/hub/status.md",
    "docs/hub/decision-log.md",
    "docs/engineering/sensor-selection.md",
    "docs/engineering/data-schema.md",
    "docs/hub/design-notes.md",
    "docs/hub/research/open-questions.md",
    "docs/decisions/0001-mcu-and-radio-selection.md",
    "docs/decisions/0007-primary-cell-power-source.md",
    "docs/decisions/0003-single-point-sensing.md",
    "docs/engineering/shore-station.md",
    "docs/hub/research/sources.md",
    "docs/analysis/telemetry-methodology.md",
    "docs/analysis/coral-bioacoustic-methodology.md",
    "docs/engineering/engineering-design-document.md",
)
_CHAT_CONTEXT_CAP = 9_000
_CHAT_PER_FILE_CAP = 1_800


def _write_chat_context(out: Path) -> None:
    """Emit ``chat-context.txt`` — the Hub + core docs concatenated — for the chat proxy to read
    and inject as knowledge. Sourced from the repo's ``docs/`` (three levels up from this
    package); if that isn't present (e.g. building outside the repo) the file is simply skipped."""
    repo_root = Path(__file__).resolve().parents[3]
    if not (repo_root / "docs").is_dir():
        return
    parts = [
        "S.C.O.U.T. project knowledge — concatenated from the repo's Knowledge Hub and core "
        "engineering and science docs. Answer questions about the project using only this.\n"
    ]
    total = 0
    for rel in _CHAT_DOCS:
        p = repo_root / rel
        if not p.exists():
            continue
        try:
            text = p.read_text(encoding="utf-8")
        except OSError:
            continue
        if rel != _CHAT_BRIEF and len(text) > _CHAT_PER_FILE_CAP:
            text = text[:_CHAT_PER_FILE_CAP] + "\n…(truncated)…\n"
        block = f"\n\n===== {rel} =====\n{text}"
        if total + len(block) > _CHAT_CONTEXT_CAP:
            break
        parts.append(block)
        total += len(block)
    _write(out / "chat-context.txt", "".join(parts))


def _copy_static(assets_out: Path) -> None:
    """Copy bundled static assets (fonts, images) into ``<out>/assets`` if any are present."""
    if not _STATIC.exists():
        return
    for child in _STATIC.iterdir():
        if child.name.startswith(".") or child.name == "README.md":
            continue
        dest = assets_out / child.name
        if child.is_dir():
            shutil.copytree(child, dest, dirs_exist_ok=True,
                            ignore=shutil.ignore_patterns(".*"))
        else:
            assets_out.mkdir(parents=True, exist_ok=True)
            shutil.copy2(child, dest)


def build_site(
    report,
    out_dir: str | Path,
    *,
    banner: str | None = None,
    generated_at: datetime | None = None,
) -> Path:
    """Build the whole site into ``out_dir`` and return the site root path.

    ``report`` is the pipeline's analysis. The site no longer shows any of it (ADR-0020 §9);
    the parameter stays so the pipeline's call is unchanged.
    """
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    assets_out = out / "assets"
    _copy_static(assets_out)

    generated_at = generated_at or datetime.now(timezone.utc)
    generated = generated_at.strftime("%Y-%m-%d %H:%M UTC")
    fonts_present = (assets_out / "fonts" / "dmsans-latin.woff2").exists()
    img_dir = assets_out / "img"
    # No site-wide ribbon: the sample-data notice appears on the Home live band instead.
    ribbon = None

    def page(base: str, active: str, mod, body_html: str) -> str:
        return layout.document(
            title=mod.TITLE, description=mod.DESCRIPTION, active=active, body=body_html,
            base=base, ribbon=ribbon, generated=generated, fonts_present=fonts_present,
        )

    ctx_root = SiteContext("", fonts_present, img_dir, ribbon, banner)
    ctx_deep = SiteContext("../", fonts_present, img_dir, ribbon, banner)

    _write(out / "index.html", page("", "home", home, home.body(ctx_root)))
    _write(out / "buoy" / "index.html", page("../", "buoy", buoy, buoy.body(ctx_deep)))
    _write(out / "science" / "index.html",
           page("../", "science", science, science.body(ctx_deep)))
    _write(out / "updates" / "index.html", page("../", "updates", updates, updates.body(ctx_deep)))
    _write(out / "about" / "index.html", page("../", "about", about, about.body(ctx_deep)))

    # The Analytics and Fleet pages moved to the console; links people already shared land here.
    for old, target in _FORWARDS.items():
        _write(out / old / "index.html", _forward_page(f"{CONSOLE_URL}{target}"))
    # Technology became Buoy (ADR-0021 §6); shared links to the old page still land on it.
    for old, new in _RENAMED.items():
        _write(out / old / "index.html", _forward_page(
            f"../{new}/", title="Buoy",
            note=f'This page moved to <a href="../{new}/">Buoy</a>.'))

    # Every photograph's credit (the Ocean Image Bank licence asks for each photographer), and what
    # else the site is made from. The old address forwards, for links already shared.
    _write(out / "credits" / "index.html", page("../", "credits", credits, credits.body(ctx_deep)))
    _write(assets_out / "credits.html", _forward_page(
        "../credits/", title="Credits", note='Credits moved to <a href="../credits/">Credits</a>.'))

    _write(out / "site.webmanifest", _manifest())

    # Knowledge context for the "Ask S.C.O.U.T." chat proxy (chatbot/worker.js reads this).
    _write_chat_context(out)
    return out


def _manifest() -> str:
    """One theme, so one ground colour, from the tokens (ADR-0020 §4)."""
    return json.dumps({
        "name": "S.C.O.U.T.", "short_name": "S.C.O.U.T.", "start_url": "/", "display": "browser",
        "theme_color": DAY_GROUND["bg"], "background_color": DAY_GROUND["bg"],
        "icons": [{"src": layout.TOUCH_ICON, "sizes": "180x180", "type": "image/png"}],
    }, indent=2) + "\n"


def _forward_page(url: str, *, title: str = "Moved to the console", note: str | None = None) -> str:
    """GitHub Pages cannot send a 301 (ADR-0020 §10): the script keeps the query, so
    ``/fleet/?buoy=N`` lands on that buoy's console page for a signed-in reader. The meta
    refresh is the no-JS fallback and drops the query (its URL is fixed at build time). The
    console's login takes no return address, so a signed-out reader ends on the dashboard.
    A renamed site page uses the same pattern with a relative ``url``, which keeps the page
    same-origin."""
    note = note or f'The live data is now in the <a href="{url}">S.C.O.U.T. console</a>.'
    return (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        f'<script>location.replace("{url}"+location.search+location.hash)</script>'
        f'<meta http-equiv="refresh" content="0; url={url}">'
        f'<link rel="canonical" href="{url}">'
        f'<meta name="robots" content="noindex"><title>{title} · S.C.O.U.T.</title>'
        f"</head><body><p>{note}</p></body></html>"
    )


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
