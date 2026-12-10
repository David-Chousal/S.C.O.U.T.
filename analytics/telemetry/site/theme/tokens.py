"""Tideline colour source — primitives, roles, status, alert and data colours, and the site's shared tokens.

Spec: docs/engineering/design-system.md. Colours are authored in OKLCH; each primitive's hex is
derived from it (and checked by ``test_tokens.py``). Nothing here is emitted as CSS any more
(ADR-0020, migration step 16): scripts/export_console_tokens.py writes these values into
console/web/design/tokens.json, and the site declares that file's names (``shared.py``). The
role names (``SEMANTIC``) remain for the Python consumers, the PNG dashboard and the contrast
tests.
"""

from __future__ import annotations

from .colour import mix, oklch_to_hex, wcag

_STONE = {0: (.993, .004), 50: (.985, .005), 100: (.968, .008), 150: (.952, .009),
          200: (.930, .010), 300: (.880, .011), 400: (.760, .012), 500: (.600, .013),
          600: (.520, .015), 700: (.420, .014), 800: (.340, .013), 900: (.270, .012)}
_LAGOON = {50: (.965, .018), 100: (.930, .025), 200: (.860, .045), 400: (.640, .080),
           500: (.550, .080), 600: (.470, .070), 700: (.400, .060), 800: (.330, .050)}
_ABYSS = {700: (.330, .030), 800: (.260, .028), 900: (.200, .025), 950: (.160, .020)}


def _ramp(name: str, stops: dict, hue: float) -> dict:
    return {f"p-{name}-{k}": ((l, c, hue), oklch_to_hex(l, c, hue)) for k, (l, c) in stops.items()}


# name → ((L, C, h), hex)
PRIMITIVES = {
    **_ramp("stone", _STONE, 65),    # warm neutral: wet sand
    **_ramp("lagoon", _LAGOON, 190),  # the one accent: deep-water teal, unused by any data scale
    **_ramp("abyss", _ABYSS, 230),   # the night ground under the hero photograph
    "p-foam-0": ((.982, .006, 75), oklch_to_hex(.982, .006, 75)),
}

# The console's day ground (David, 2026-11-06): white page and surfaces, a neutral grey well.
# scripts/export_console_tokens.py reads these; the site moved onto them on 2026-12-10
# (ADR-0020 §4), so the site and console grounds are one value.
DAY_GROUND = {"bg": "#ffffff", "surface": "#ffffff", "surface-sunken": "#f1f1f0"}

# The site's role names, now on the console's ground. A value is a primitive name or a hex.
SEMANTIC = {
    "color-canvas": DAY_GROUND["bg"],
    "color-canvas-sunken": DAY_GROUND["surface-sunken"],
    "color-surface": DAY_GROUND["surface"],
    "color-surface-raised": DAY_GROUND["surface"],
    "color-text": "p-stone-900",
    "color-text-muted": "p-stone-600",
    "color-text-subtle": "p-stone-600",
    "color-line": "p-stone-300",
    "color-line-strong": "p-stone-500",
    "color-accent": "p-lagoon-600",
    "color-accent-hover": "p-lagoon-700",
    "color-accent-tint": "p-lagoon-100",
    "color-on-accent": "p-stone-0",
    "color-focus": "p-lagoon-600",
}

# Text roles and the grounds each may sit on. text-subtle is deliberately absent from
# canvas-sunken (4.52:1 is one rounding step from failing).
TEXT_PAIRS = [
    *[(fg, bg) for fg in ("color-text", "color-text-muted", "color-text-subtle")
      for bg in ("color-canvas", "color-surface", "color-surface-raised")],
    ("color-text", "color-canvas-sunken"), ("color-text-muted", "color-canvas-sunken"),
    ("color-accent", "color-canvas"), ("color-accent", "color-surface"),
    ("color-accent", "color-accent-tint"), ("color-text-muted", "color-accent-tint"),
    ("color-on-accent", "color-accent"), ("color-on-accent", "color-accent-hover"),
]

# Instrument status — quiet; the colour goes on the glyph, the label stays text-muted.
# Live, stale and warning keep their hues but are spread in lightness and chroma so they stay
# at least ΔE 20 apart for deuteranopes and protanopes (ADR-0019, 2026-12-03): stale is a
# saturated amber, warning a darker red. Before this, stale and warning were ΔE 0.6 apart
# under deuteranopia.
STATUS = {
    "live": oklch_to_hex(.50, .10, 160),
    "stale": oklch_to_hex(.52, .14, 75),
    "offline": oklch_to_hex(.49, .012, 65),
    "warning": oklch_to_hex(.40, .12, 35),
}

# NOAA Coral Reef Watch Bleaching Alert Area, including Levels 3–5 (added 2023-12-15).
_ALERT_LCH = {
    "nostress": (.80, .05, 235), "watch": (.86, .15, 95), "warning": (.73, .15, 60),
    "alert1": (.57, .19, 30), "alert2": (.48, .16, 25), "alert3": (.42, .15, 355),
    "alert4": (.36, .14, 320), "alert5": (.29, .11, 300),
}
ALERT_LIGHTNESS = {level: lch[0] for level, lch in _ALERT_LCH.items()}


def _on(fill: str) -> str:
    ink, foam = PRIMITIVES["p-stone-900"][1], PRIMITIVES["p-stone-0"][1]
    return ink if wcag(ink, fill) >= wcag(foam, fill) else foam


# level → (fill, label colour on that fill)
ALERTS = {level: (oklch_to_hex(*lch), _on(oklch_to_hex(*lch))) for level, lch in _ALERT_LCH.items()}


def _text_variant(lch: tuple) -> str:
    """The level's hue, darkened until it reads as text (≥ 4.6:1) on the canvas, the sunken
    canvas, and its own 12% badge tint over the surface."""
    l, c, h = lch
    surface = PRIMITIVES["p-stone-50"][1]
    grounds = (PRIMITIVES["p-stone-100"][1], PRIMITIVES["p-stone-200"][1])
    while True:
        text = oklch_to_hex(l, c, h)
        tint = mix(text, 0.12, surface)
        if all(wcag(text, g) >= 4.6 for g in (*grounds, tint)):
            return text
        l -= 0.01


# level → a text-safe colour in the level's hue, for labels and verdicts set as text.
ALERT_TEXT = {level: _text_variant(lch) for level, lch in _ALERT_LCH.items()}

# Variable identity: cmocean thermal 0.50 and turbid 0.60; instrument health is neutral ink.
DATA = {
    "data-temp": "#b15f82",
    "data-turb": "#8a5e3a",
    "data-instrument": PRIMITIVES["p-stone-700"][1],
}

# Okabe–Ito, re-lit until each mark clears 3:1 on the canvas; orange/ochre dropped (deutan clash).
CATEGORICAL = [oklch_to_hex(*lch) for lch in (
    (.50, .13, 245), (.57, .17, 42), (.55, .11, 165), (.53, .13, 345), (.62, .10, 225))]

# ── Shared tokens the public site adds (ADR-0020 §3) ─────────────────────────────────────
# Written into console/web/design/tokens.json by scripts/export_console_tokens.py, alongside the
# console's own tokens, and emitted on the site's :root from there (theme/shared.py), so the
# console may use them and neither app can drift. Fluid values run between a 375 px and a
# 1440 px viewport and end on existing token steps (ADR-0020 §2); nothing else may use clamp().
_BRAND = "var(--font-sans)"
SHARED = {
    "typeScale": (
        ("type-brand-display", f"500 clamp(48px, 31.1px + 4.51vw, 96px)/1.05 {_BRAND}"),
        ("type-brand-title", f"500 clamp(40px, 31.5px + 2.25vw, 64px)/1.1 {_BRAND}"),
        ("type-brand-heading", f"500 clamp(28px, 23.8px + 1.13vw, 40px)/1.2 {_BRAND}"),
        ("type-lead", f"400 18px/28px {_BRAND}"),
        ("type-prose", f"400 16px/24px {_BRAND}"),
    ),
    # The brand headlines' tracking from ADR-0020 §3; the heading's −0.02 em is --track-tight.
    "track": (("track-brand-display", "-0.03em"), ("track-brand-title", "-0.025em")),
    "spacing": (
        ("space-16", "64px"), ("space-24", "96px"),
        ("space-section", "clamp(var(--space-12), 31.1px + 4.51vw, var(--space-24))"),
    ),
    "size": (("content-wide", "1280px"), ("measure", "64ch"), ("control-lg", "40px")),
    "shadow": (("shadow-float", "0 1px 2px rgba(43,37,32,.06), 0 8px 24px -12px rgba(43,37,32,.16)"),),
    "motion": (("dur-arrive", "480ms"),),
}
# Light over a photograph: an image treatment, the same in every theme (ADR-0020 §4). Muted text
# is foam at 80 % over the abyss scrim, which is what the hero measured its contrast against.
SHARED_COLOURS = {
    "on-image": (PRIMITIVES["p-foam-0"][1], "Text and icons over a photograph, on --scrim-image."),
    "on-image-muted": (mix(PRIMITIVES["p-foam-0"][1], .80, PRIMITIVES["p-abyss-950"][1]),
                       "Secondary text over a photograph (eyebrows, credits)."),
    "scrim-image": (PRIMITIVES["p-abyss-950"][1],
                    "The shade laid over a photograph under text; mixed toward transparent."),
}


def hex_of(name: str) -> str:
    """Resolve a primitive or a role to its opaque hex value."""
    ref = SEMANTIC.get(name, name)
    return ref if ref.startswith("#") else PRIMITIVES[ref][1]
