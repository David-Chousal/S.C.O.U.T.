"""The console's colour tokens (SCO-238) come from Tideline and stay readable in both themes.

The console adopts the COR design system, but its colours are computed from the site's Tideline
tokens by scripts/export_console_tokens.py, except the night theme's charcoal neutrals. These tests fail if the committed tokens.json drifts
from that script, or if a text or mark pair drops below WCAG AA in the day or night theme.
"""

import importlib.util
import json
import unittest
from pathlib import Path

from telemetry.site.theme.colour import chroma, delta_e, wcag
from telemetry.site.theme.tokens import PRIMITIVES

REPO = Path(__file__).resolve().parents[3]


def _export():
    spec = importlib.util.spec_from_file_location(
        "export_console_tokens", REPO / "scripts" / "export_console_tokens.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


EXPORT = _export()
COLOURS = {t["name"]: t["value"] for t in json.loads(EXPORT.OUT.read_text())["color"]["tokens"]}


def _value(name: str, theme: str) -> str:
    value = COLOURS[name][theme]
    while value.startswith("{"):
        value = COLOURS[value[1:-1]][theme]
    return value


TEXT = [(fg, bg) for fg in ("ink", "ink-muted") for bg in ("bg", "surface", "surface-sunken")] + [
    ("accent", "bg"), ("accent", "surface"), ("on-accent", "accent"), ("accent", "accent-soft"),
    ("ink", "accent-soft"), ("positive", "bg"), ("negative", "bg"), ("caution", "bg"),
    ("positive", "positive-soft"), ("negative", "negative-soft"), ("caution", "caution-soft"),
    # Threshold lines carry their own label in the annotation colour (the bench monitor, charts).
    ("annotation", "bg"), ("annotation", "surface"),
]
MARKS = [("line-strong", "surface"), ("focus", "bg"), ("focus", "surface"),
         *((f"series-{i}", "bg") for i in range(1, 6)), ("series-temp", "bg"), ("series-turb", "bg")]


class Drift(unittest.TestCase):
    def test_committed_tokens_match_the_generator(self):
        self.assertEqual(EXPORT.OUT.read_text(), EXPORT.render())

    def test_the_accent_is_tideline_lagoon(self):
        self.assertEqual(COLOURS["accent"]["light"], PRIMITIVES["p-lagoon-600"][1])

    def test_the_ground_is_white_by_day_and_charcoal_by_night(self):
        # White by day since 2026-11-06 (decision log): the page, the menu and the top bar.
        self.assertEqual(COLOURS["bg"]["light"], "#ffffff")
        self.assertEqual(COLOURS["surface"]["light"], "#ffffff")
        # Charcoal by night since 2026-12-08, not Tideline's teal abyss.
        self.assertEqual(COLOURS["bg"]["dark"], "#121212")


class Contrast(unittest.TestCase):
    def test_text_pairs_clear_aa_in_both_themes(self):
        for theme in ("light", "dark"):
            for fg, bg in TEXT:
                with self.subTest(theme=theme, fg=fg, bg=bg):
                    self.assertGreaterEqual(wcag(_value(fg, theme), _value(bg, theme)), 4.5)

    def test_marks_and_controls_clear_three_to_one_in_both_themes(self):
        for theme in ("light", "dark"):
            for fg, bg in MARKS:
                with self.subTest(theme=theme, fg=fg, bg=bg):
                    self.assertGreaterEqual(wcag(_value(fg, theme), _value(bg, theme)), 3.0)


VISIONS = ("normal", "deutan", "protan")
SERIES = [f"series-{i}" for i in range(1, 6)]
# Status colours and the annotation line must never be mistaken for one another (ADR-0019).
STATUS_SET = ["positive", "caution", "negative", "annotation"]
STATUS_MIN_DE = 20
SERIES_MIN_DE = 15


def _pairs(names):
    return [(a, b) for i, a in enumerate(names) for b in names[i + 1:]]


class ColourVision(unittest.TestCase):
    """Machado 2009 deuteranopia and protanopia, CIELAB ΔE (audit 2, section 3.2)."""

    def _assert_apart(self, pairs, minimum):
        for theme in ("light", "dark"):
            for a, b in pairs:
                for kind in VISIONS:
                    with self.subTest(theme=theme, pair=(a, b), vision=kind):
                        self.assertGreaterEqual(delta_e(_value(a, theme), _value(b, theme), kind), minimum)

    def test_status_colours_stay_apart_for_colour_blind_readers(self):
        self._assert_apart(_pairs(STATUS_SET), STATUS_MIN_DE)

    def test_buoy_series_stay_apart_for_colour_blind_readers(self):
        self._assert_apart(_pairs(SERIES), SERIES_MIN_DE)

    def test_the_two_variable_colours_stay_apart(self):
        # Variable colours appear together only when one buoy is shown, never mixed with series.
        self._assert_apart([("series-temp", "series-turb")], SERIES_MIN_DE)

    def test_the_annotation_line_never_looks_like_a_buoy(self):
        self._assert_apart([("annotation", s) for s in SERIES], SERIES_MIN_DE)

    def test_soft_status_grounds_are_visibly_tinted_at_night(self):
        # A failed banner must read as red, not grey (audit 2, P2-11).
        for name in ("positive-soft", "caution-soft", "negative-soft"):
            with self.subTest(name=name):
                self.assertGreaterEqual(chroma(_value(name, "dark")), 10)


if __name__ == "__main__":
    unittest.main()
