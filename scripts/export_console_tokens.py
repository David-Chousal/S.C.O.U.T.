#!/usr/bin/env python3
"""Write console/web/design/tokens.json: the COR token structure, valued from Tideline (SCO-238).

The team console adopts COR's design system (rails and bays, keys, signal meters) but speaks
S.C.O.U.T.'s colour: every colour below is computed from the public site's Tideline tokens
(analytics/telemetry/site/theme/tokens.py), so the console and the site cannot drift apart. The
non-colour families (spacing, radius, size, z-index) are COR's, which suit an operator console.

    python3 scripts/export_console_tokens.py           # then: cd console/web && npm run tokens

analytics/telemetry/tests/test_console_tokens.py fails if the committed file drifts from this
script or a text pair drops below WCAG AA.
"""

from __future__ import annotations

import json
import pathlib
import sys

_ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(_ROOT / "analytics"))

from telemetry.site.theme.colour import mix, oklch_to_hex  # noqa: E402
from telemetry.site.theme.tokens import ALERTS, CATEGORICAL, DATA, PRIMITIVES, STATUS  # noqa: E402

OUT = _ROOT / "console" / "web" / "design" / "tokens.json"

P = {name: hexval for name, (_, hexval) in PRIMITIVES.items()}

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


def _pair(light: str, dark: str, usage: str) -> dict:
    return {"light": light, "dark": dark, "usage": usage}


def colours() -> dict[str, dict]:
    # day_surface still tints the soft status grounds, so they keep their colour.
    day_surface, night_surface = P["p-stone-0"], P["p-abyss-800"]
    return {
        # White by day (David, 2026-11-06), not the site's warm-stone canvas: the console reads as a tool,
        # and its bays, inputs and the sign-in art keep their contrast against it.
        "bg": _pair("#ffffff", P["p-abyss-900"], "The page ground: white by day, the abyss by night."),
        # White and a neutral grey by day too (David, 2026-11-06): the menu, top bar, Fred's panel and
        # cards match the white page, and inputs are no longer sand-coloured.
        "surface": _pair("#ffffff", night_surface, "Floating layers (menus, dialogs, drawers), the menu, top bar and Fred's panel."),
        "surface-sunken": _pair("#f1f1f0", P["p-abyss-950"], "Inputs, table header rows, empty-state wells: a neutral grey by day."),
        "line": _pair(P["p-stone-300"], P["p-abyss-700"], "1px hairlines: table rules, gridlines, range tracks."),
        "line-strong": _pair(P["p-stone-500"], mix(P["p-foam-0"], .42, P["p-abyss-900"]), "Input and control borders (3:1 on surface)."),
        "rail": _pair("{ink}", mix(P["p-foam-0"], .60, P["p-abyss-900"]), "The 2px rule across the top of every bay. The only heavy line; softer than ink by night so the rails do not glare."),
        "ink": _pair(P["p-stone-900"], P["p-foam-0"], "Headings, readouts, body copy."),
        "ink-muted": _pair(P["p-stone-600"], mix(P["p-foam-0"], .66, P["p-abyss-900"]), "Labels, captions, axis text, timestamps (≥ 4.5:1). Tideline's text-subtle by day, so secondary text visibly recedes from ink."),
        "accent": _pair(P["p-lagoon-600"], P["p-lagoon-200"], "Tideline's lagoon teal: the one interactive colour. Primary keys, links, current nav, focus."),
        "accent-soft": _pair(P["p-lagoon-100"], P["p-lagoon-800"], "Selected rows, active chips, nav hover. Text on it is ink or accent."),
        "on-accent": _pair(P["p-stone-0"], P["p-abyss-950"], "Text and icons on an accent fill."),
        "focus": _pair("{accent}", "{accent}", "Focus ring: solid 2px, 2px offset."),
        "annotation": _pair(*_ANNOTATION, "Chart annotations: thresholds such as the bleaching MMM + 1 °C line, always dashed. Never text, never status, never a series colour."),
        "positive": _pair(STATUS["live"], _NIGHT_STATUS["live"], "Live, confirmed, good change. Always with a word or sign."),
        "positive-soft": _pair(mix(STATUS["live"], .12, day_surface), _NIGHT_SOFT["live"], "Ground of a confirmed or live chip."),
        "negative": _pair(STATUS["warning"], _NIGHT_STATUS["warning"], "Failed, rejected, destructive. Always with a word or icon."),
        "negative-soft": _pair(mix(STATUS["warning"], .12, day_surface), _NIGHT_SOFT["warning"], "Ground of a rejected or failed chip."),
        "caution": _pair(STATUS["stale"], _NIGHT_STATUS["stale"], "Stale data, pending changes, sign-off outstanding."),
        "caution-soft": _pair(mix(STATUS["stale"], .12, day_surface), _NIGHT_SOFT["stale"], "Ground of a pending or stale chip."),
        "scrim": _pair("rgba(43,37,32,0.48)", "rgba(5,15,20,0.64)", "Backdrop behind dialogs."),
        **{f"series-{i + 1}": _pair(CATEGORICAL[i], _NIGHT_SERIES[i], f"Categorical series {i + 1} (Tideline's Okabe–Ito set): one per buoy.")
           for i in range(len(CATEGORICAL))},
        "series-temp": _pair(DATA["data-temp"], _NIGHT_TEMP, "Water temperature, wherever it is plotted (Tideline data-temp)."),
        "series-turb": _pair(DATA["data-turb"], mix(DATA["data-turb"], .55, P["p-foam-0"]), "Turbidity, wherever it is plotted (Tideline data-turb)."),
        "series-other": _pair("{ink-muted}", "{ink-muted}", "Anything past the categorical set, grouped as Other."),
        # NOAA Coral Reef Watch's alert hues, the same fills the public site's Science page uses (SCO-314).
        # A fixed swatch in both themes, always with its level named on it in the on-alert colour.
        **{f"alert-{level}": _pair(fill, fill, f"Bleaching alert swatch, {level} (Tideline, NOAA CRW hue). Always with the level's name.")
           for level, (fill, _) in ALERTS.items()},
        **{f"on-alert-{level}": _pair(on, on, f"Label on the {level} swatch (≥ 4.5:1).") for level, (_, on) in ALERTS.items()},
        **{f"seq-{i}": _pair(P[f"p-lagoon-{day}"], P[f"p-lagoon-{night}"], "Sequential scale: lagoon stepping in lightness, never a rainbow.")
           for i, (day, night) in enumerate(((50, 800), (200, 700), (400, 500), (600, 400), (800, 200)))},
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
        "spacing": {"tokens": [{"name": f"space-{n}", "value": f"{px}px"}
                               for n, px in ((1, 4), (2, 8), (3, 12), (4, 16), (6, 24), (8, 32))]},
        "radius": {"tokens": [{"name": "radius-sm", "value": "2px"}, {"name": "radius-md", "value": "4px"},
                              {"name": "radius-full", "value": "999px"}]},
        "shadow": {"tokens": [{"name": "shadow-pop", "value": {"light": "0 8px 24px rgba(43,37,32,0.12)",
                                                                "dark": "0 8px 24px rgba(0,0,0,0.5)"}}]},
        "size": {"tokens": [{"name": n, "value": v} for n, v in (
            ("control-sm", "28px"), ("control", "34px"), ("control-touch", "44px"), ("row", "40px"),
            ("topbar", "56px"), ("sidebar", "232px"), ("drawer", "440px"), ("dialog", "480px"), ("icon", "16px"))]},
        "zIndex": {"tokens": [{"name": n, "value": v} for n, v in (
            ("z-sticky", "10"), ("z-drag", "20"), ("z-drawer", "30"), ("z-dialog", "40"), ("z-menu", "50"),
            ("z-toast", "60"), ("z-tooltip", "70"))]},
    }


def render() -> str:
    return json.dumps(tokens(), indent=2, ensure_ascii=False) + "\n"


if __name__ == "__main__":
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(render())
    print(f"wrote {OUT.relative_to(_ROOT)}")  # noqa: T201 — CLI output
