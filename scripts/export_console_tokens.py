#!/usr/bin/env python3
"""Write console/web/design/tokens.json: the COR token structure, valued from Tideline (SCO-238).

The team console adopts COR's design system (rails and bays, keys, signal meters) but speaks
S.C.O.U.T.'s colour: every colour below is computed from the public site's Tideline tokens
(analytics/telemetry/site/theme/tokens.py), so the console and the site cannot drift apart. The one
exception is the night theme's neutrals (_CHARCOAL, _NIGHT_SEQUENCE), which only the console has.
The non-colour families (spacing, radius, size, z-index) are COR's, which suit an operator console.

    python3 scripts/export_console_tokens.py           # then: cd console/web && npm run tokens

analytics/telemetry/tests/test_console_tokens.py fails if the committed file drifts from this
script or a text pair drops below WCAG AA; console/web/src/styles/tokens-css-test.ts fails if
tokens.css drifts from the file.
"""

from __future__ import annotations

import json
import pathlib
import sys

_ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(_ROOT / "analytics"))

from telemetry.site.theme.colour import mix, oklch_to_hex  # noqa: E402
from telemetry.site.theme.tokens import (  # noqa: E402
    ALERTS, CATEGORICAL, DATA, DAY_GROUND, PRIMITIVES, SHARED, SHARED_COLOURS, STATUS)

OUT = _ROOT / "console" / "web" / "design" / "tokens.json"

P = {name: hexval for name, (_, hexval) in PRIMITIVES.items()}

# The console's night neutrals: charcoal greys, not Tideline's teal abyss (2026-12-08). The site has
# one theme, so these never reach it.
_CHARCOAL = {
    "bg": "#121212", "surface": "#1c1c1c", "surface-sunken": "#0c0c0c", "line": "#333333",
    "line-strong": "#6b6b6b", "rail": "#9a9a9a", "ink": "#f2f2f2", "ink-muted": "#a1a1a1",
    "accent": "#d9d9d9", "accent-soft": "#2a2a2a", "on-accent": "#000000",
}
_NIGHT_SEQUENCE = ("#1f1f1f", "#353535", "#5c5c5c", "#858585", "#d9d9d9")

# Status hues lifted for the night ground (Tideline's STATUS hues, lighter), spread so each pair
# stays at least ΔE 20 apart for deuteranopes and protanopes (ADR-0019).
_NIGHT_STATUS_LCH = {"live": (.84, .10, 165), "stale": (.84, .12, 80), "warning": (.74, .12, 35)}
_NIGHT_STATUS = {name: oklch_to_hex(*lch) for name, lch in _NIGHT_STATUS_LCH.items()}
# Night status grounds: a dark tint in the status hue, not the status colour faded over the
# surface, which came out grey (audit 2, P2-11).
_NIGHT_SOFT = {name: oklch_to_hex(.30, .04, lch[2]) for name, lch in _NIGHT_STATUS_LCH.items()}
# Annotation (threshold lines): a quiet violet, outside every status hue and clear of every
# series, drawn dashed (ADR-0019). It used to be series 2's orange.
_ANNOTATION = (oklch_to_hex(.34, .10, 300), oklch_to_hex(.66, .16, 280))
_NIGHT_SERIES = [oklch_to_hex(*lch) for lch in (
    (.76, .11, 245), (.78, .13, 42), (.78, .10, 165), (.76, .11, 345), (.88, .10, 230))]
_NIGHT_TEMP = oklch_to_hex(.76, .09, 350)


_SANS, _MONO = "var(--font-sans)", "var(--font-mono)"
# The app's six steps (audit 2, section 6.1) and the page title, with weight variants of body and small.
_APP_TYPE = (
    ("display", f"700 32px/40px {_SANS}"), ("value", f"700 24px/32px {_SANS}"),
    ("page", f"600 20px/28px {_SANS}"), ("title", f"600 16px/24px {_SANS}"),
    ("body", f"400 14px/20px {_SANS}"),
    ("body-medium", f"500 14px/20px {_SANS}"), ("body-strong", f"600 14px/20px {_SANS}"),
    ("small", f"400 13px/20px {_SANS}"), ("small-medium", f"500 13px/20px {_SANS}"),
    ("label", f"500 12px/16px {_MONO}"), ("mono", f"400 13px/20px {_MONO}"),
)
# Brand art, not UI text: the wordmark and the sign-in slogan.
_BRAND_TYPE = (("wordmark", f"700 22px/1 {_SANS}"), ("hero", f"700 34px/38px {_SANS}"))
# The report page preview is paper: its scale is mirrored in points by the PDF renderer
# (1 px = 0.75 pt), so it keeps its own sizes, named by size and weight (audit 2, P2-02).
_PRINT_TYPE = tuple((f"print-{size}{'-' + str(w) if w != 400 else ''}{'-mono' if mono else ''}",
                     f"{w} {size}px/{lh} {_MONO if mono else _SANS}")
                    for size, w, lh, mono in (
    (8, 400, "1", True), (9, 400, "12px", True), (9, 500, "12px", True), (10, 400, "14px", False),
    (10, 500, "14px", True), (11, 400, "15px", False), (11, 500, "15px", False), (11, 400, "16px", True),
    (12, 400, "17px", False), (12, 700, "16px", False), (13, 400, "18px", False), (14, 400, "20px", False),
    (14, 700, "20px", False), (18, 700, "24px", False), (20, 700, "26px", False), (22, 700, "28px", False),
    (24, 700, "30px", False), (28, 700, "32px", False)))
_TYPE = _APP_TYPE + _BRAND_TYPE + _PRINT_TYPE

# Elevation (audit 2, P2-24): bevel for keys, a lift for hover and cards, pop for menus and
# dialogs, plus the focus ring and the hairline rule drawn under tab strips.
_SHADOWS = (
    ("bevel", "inset 0 -2px 0 var(--line)"),
    ("bevel-primary", {"light": "inset 0 -2px 0 rgba(0,0,0,0.28)",
                       "dark": "inset 0 -2px 0 rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)"}),
    ("bevel-pressed", {"light": "inset 0 -1px 0 rgba(0,0,0,0.28)", "dark": "inset 0 -1px 0 rgba(0,0,0,0.5)"}),
    ("shadow-1", {"light": "0 3px 6px rgba(0,0,0,0.14)", "dark": "0 3px 6px rgba(0,0,0,0.4)"}),
    ("shadow-pop", {"light": "0 8px 24px rgba(43,37,32,0.12)", "dark": "0 8px 24px rgba(0,0,0,0.5)"}),
    ("ring", "0 0 0 2px var(--surface), 0 0 0 4px var(--focus)"),
    ("rule-under", "inset 0 -1px 0 var(--line)"),
)


# Tokens only the console reads. The site declares every other name, and its CSS is at its transfer
# budget (test_performance.py), so theme/shared.py leaves these out.
_CONSOLE_ONLY = {"dur-reveal", "dur-turn", "ease-in-out", "type-page"}


def _pair(light: str, dark: str, usage: str) -> dict:
    return {"light": light, "dark": dark, "usage": usage}


def colours() -> dict[str, dict]:
    # day_surface still tints the soft status grounds, so they keep their colour.
    day_surface = P["p-stone-0"]
    return {
        # White by day (David, 2026-11-06), not the site's warm-stone canvas: the console reads as a tool,
        # and its bays, inputs and the sign-in art keep their contrast against it.
        "bg": _pair(DAY_GROUND["bg"], _CHARCOAL["bg"], "The page ground: white by day, charcoal by night."),
        # White and a neutral grey by day too (David, 2026-11-06): the menu, top bar, Fred's panel and
        # cards match the white page, and inputs are no longer sand-coloured.
        "surface": _pair(DAY_GROUND["surface"], _CHARCOAL["surface"], "Floating layers (menus, dialogs, drawers), the menu, top bar and Fred's panel."),
        "surface-sunken": _pair(DAY_GROUND["surface-sunken"], _CHARCOAL["surface-sunken"], "Inputs, table header rows, empty-state wells: a neutral grey by day."),
        "line": _pair(P["p-stone-300"], _CHARCOAL["line"], "1px hairlines: table rules, gridlines, range tracks."),
        "line-strong": _pair(P["p-stone-500"], _CHARCOAL["line-strong"], "Input and control borders (3:1 on surface)."),
        "rail": _pair("{ink}", _CHARCOAL["rail"], "The 2px rule across the top of every bay. The only heavy line; softer than ink by night so the rails do not glare."),
        "ink": _pair(P["p-stone-900"], _CHARCOAL["ink"], "Headings, readouts, body copy."),
        "ink-muted": _pair(P["p-stone-600"], _CHARCOAL["ink-muted"], "Labels, captions, axis text, timestamps (≥ 4.5:1). Tideline's text-subtle by day, so secondary text visibly recedes from ink."),
        "accent": _pair(P["p-lagoon-600"], _CHARCOAL["accent"], "The one interactive colour: Tideline's lagoon teal by day, light grey by night. Primary keys, links, current nav, focus."),
        "accent-soft": _pair(P["p-lagoon-100"], _CHARCOAL["accent-soft"], "Selected rows, active chips, nav hover. Text on it is ink or accent."),
        "on-accent": _pair(P["p-stone-0"], _CHARCOAL["on-accent"], "Text and icons on an accent fill."),
        "focus": _pair("{accent}", "{accent}", "Focus ring: solid 2px, 2px offset."),
        "annotation": _pair(*_ANNOTATION, "Chart annotations: thresholds such as the bleaching MMM + 1 °C line, always dashed. Never text, never status, never a series colour."),
        "positive": _pair(STATUS["live"], _NIGHT_STATUS["live"], "Live, confirmed, good change. Always with a word or sign."),
        "positive-soft": _pair(mix(STATUS["live"], .12, day_surface), _NIGHT_SOFT["live"], "Ground of a confirmed or live chip."),
        "negative": _pair(STATUS["warning"], _NIGHT_STATUS["warning"], "Failed, rejected, destructive. Always with a word or icon."),
        "negative-soft": _pair(mix(STATUS["warning"], .12, day_surface), _NIGHT_SOFT["warning"], "Ground of a rejected or failed chip."),
        "caution": _pair(STATUS["stale"], _NIGHT_STATUS["stale"], "Stale data, pending changes, sign-off outstanding."),
        "caution-soft": _pair(mix(STATUS["stale"], .12, day_surface), _NIGHT_SOFT["stale"], "Ground of a pending or stale chip."),
        "scrim": _pair("rgba(43,37,32,0.48)", "rgba(0,0,0,0.64)", "Backdrop behind dialogs."),
        **{f"series-{i + 1}": _pair(CATEGORICAL[i], _NIGHT_SERIES[i], f"Categorical series {i + 1} (Tideline's Okabe–Ito set): one per buoy.")
           for i in range(len(CATEGORICAL))},
        "series-temp": _pair(DATA["data-temp"], _NIGHT_TEMP, "Water temperature, wherever it is plotted (Tideline data-temp)."),
        "series-turb": _pair(DATA["data-turb"], mix(DATA["data-turb"], .55, P["p-foam-0"]), "Turbidity, wherever it is plotted (Tideline data-turb)."),
        "series-other": _pair("{ink-muted}", "{ink-muted}", "Anything past the categorical set, grouped as Other."),
        # Paper: the report page preview is always printed light, whatever the theme (audit 2, P2-14).
        **{f"paper-{name}": _pair(light, light, f"Report page preview: the day theme's {name}, in both themes.")
           for name, light in (("bg", DAY_GROUND["bg"]), ("surface-sunken", DAY_GROUND["surface-sunken"]), ("ink", P["p-stone-900"]),
                               ("ink-muted", P["p-stone-600"]), ("line", P["p-stone-300"]),
                               ("line-strong", P["p-stone-500"]))},
        # NOAA Coral Reef Watch's alert hues, the same fills the public site's Science page uses (SCO-314).
        # A fixed swatch in both themes, always with its level named on it in the on-alert colour.
        **{f"alert-{level}": _pair(fill, fill, f"Bleaching alert swatch, {level} (Tideline, NOAA CRW hue). Always with the level's name.")
           for level, (fill, _) in ALERTS.items()},
        **{f"on-alert-{level}": _pair(on, on, f"Label on the {level} swatch (≥ 4.5:1).") for level, (_, on) in ALERTS.items()},
        **{f"seq-{i}": _pair(P[f"p-lagoon-{day}"], night, "Sequential scale: one hue stepping in lightness (lagoon by day, grey by night), never a rainbow.")
           for i, (day, night) in enumerate(zip((50, 200, 400, 600, 800), _NIGHT_SEQUENCE))},
        # The public site's image treatment (ADR-0020 §3, §4): the same in both themes.
        **{name: _pair(value, value, usage) for name, (value, usage) in SHARED_COLOURS.items()},
    }


def tokens() -> dict:
    return {
        "name": "S.C.O.U.T. Console (COR system, Tideline colour)",
        "version": 1,
        "type": {
            "families": {
                "sans": "\"DM Sans\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif",
                "mono": "\"JetBrains Mono\", ui-monospace, \"SF Mono\", Menlo, Consolas, monospace",
            },
        },
        "color": {
            "themes": [{"id": "light", "name": "Day"}, {"id": "dark", "name": "Night"}],
            "tokens": [{"name": name, "value": {"light": v["light"], "dark": v["dark"]}, "usage": v["usage"]}
                       for name, v in colours().items()],
        },
        # Type, space, size, shape and motion follow the console design contract (ADR-0019,
        # audit 2 section 6). Components use these and nothing else (stylelint enforces it).
        "typeScale": {"tokens": [{"name": f"type-{n}", "value": v,
                                  **({"scope": "console"} if f"type-{n}" in _CONSOLE_ONLY else {})} for n, v in _TYPE]},
        "track": {"tokens": [{"name": f"track-{n}", "value": v} for n, v in (
            ("tight", "-0.02em"), ("snug", "-0.01em"), ("caps", "0.06em"))]},
        "spacing": {"tokens": [{"name": f"space-{n}", "value": f"{px}px"} for n, px in (
            ("0-5", 2), (1, 4), (2, 8), (3, 12), (4, 16), (5, 20), (6, 24), (8, 32), (10, 40), (12, 48))]},
        "stroke": {"tokens": [{"name": f"stroke-{n}", "value": f"{n}px"} for n in (1, 2, 3)]},
        "radius": {"tokens": [{"name": "radius-sm", "value": "4px"}, {"name": "radius-md", "value": "6px"},
                              {"name": "radius-full", "value": "999px"}]},
        "shadow": {"tokens": [{"name": n, "value": v} for n, v in _SHADOWS]},
        "size": {"tokens": [{"name": n, "value": v} for n, v in (
            ("control-sm", "24px"), ("control", "32px"), ("control-touch", "44px"), ("row", "36px"),
            ("topbar", "52px"), ("sidebar", "248px"), ("drawer", "440px"), ("dialog", "480px"),
            ("dialog-wide", "960px"), ("content", "1040px"), ("icon", "16px"))]},
        "motion": {"tokens": [{"name": n, "value": v, **({"scope": "console"} if n in _CONSOLE_ONLY else {})} for n, v in (
            ("dur-1", "80ms"), ("dur-2", "160ms"), ("dur-3", "240ms"), ("dur-turn", "320ms"), ("dur-pulse", "1400ms"),
            ("dur-reveal", "1200ms"), ("delay-tip", "400ms"), ("ease-out", "cubic-bezier(.2, .7, .2, 1)"),
            ("ease-in", "cubic-bezier(.4, 0, 1, 1)"), ("ease-in-out", "cubic-bezier(.4, 0, .2, 1)"))]},
        "zIndex": {"tokens": [{"name": n, "value": v} for n, v in (
            ("z-sticky", "10"), ("z-drag", "20"), ("z-drawer", "30"), ("z-dialog", "40"), ("z-menu", "50"),
            ("z-toast", "60"), ("z-tooltip", "70"))]},
    }


def _with_shared(doc: dict) -> dict:
    """Append the tokens the public site adds (ADR-0020 §3) after each family's own, so every
    console token keeps its place and value."""
    for family, extra in SHARED.items():
        doc[family]["tokens"] = [*doc[family]["tokens"], *({"name": n, "value": v} for n, v in extra)]
    return doc


def render() -> str:
    return json.dumps(_with_shared(tokens()), indent=2, ensure_ascii=False) + "\n"


if __name__ == "__main__":
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(render())
    print(f"wrote {OUT.relative_to(_ROOT)}")  # noqa: T201 — CLI output
