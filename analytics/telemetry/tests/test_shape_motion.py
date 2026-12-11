"""Tideline step 5: one token vocabulary, the shape rule, the spacing scale, and motion timing.

Spec: docs/engineering/design-system.md (Radii, Elevation, Space, Breakpoints, Motion).
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from telemetry.site import theme

_TELEMETRY = Path(__file__).resolve().parents[1]
_BUILDERS = [*sorted((_TELEMETRY / "site").glob("*.py")),
             *sorted((_TELEMETRY / "site" / "pages").glob("*.py"))]

# Retired in step 5; the chart and alert colours followed in step 6. bg, surface, ink, line,
# accent, accent-soft, on-accent and ring came back on 2026-12-10 as the console's own tokens,
# which the site now declares (ADR-0020 §1, §4), so they are no longer listed.
_LEGACY = ("sand", "bg-2", "surface-2", "text", "muted", "line-2", "radius", "radius-lg", "track", "ease",
           "dur", "font", "gutter", "section", "coral", "c-temp", "c-dhw", "c-turb", "c-batt",
           "a-nostress", "a-watch", "a-warning", "a-alert1", "a-alert2")
# Inline styles a builder may still write: data-driven positions on a chart and measured
# aspect ratios. Every one carries a computed value; none is a hand-tuned style.
_ALLOWED_INLINE = re.compile(
    r"^(aspect-ratio:\{\w+\}|--y:\{[^}]+\}%|--x0:\{[^}]+\}%;--x1:\{[^}]+\}%)$")
# Colour changes are quick; everything else (movement, and opacity fades, which are arrivals)
# settles within --dur-settle.
_QUICK_PROPS = {"color", "background", "background-color", "border-color", "filter", "fill",
                "stroke"}


def _rules(css: str):
    for sel, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        yield sel.strip().split("\n")[-1].strip(), body


def _ms(value: str) -> float | None:
    m = re.fullmatch(r"([\d.]+)(ms|s)", value)
    if m:
        return float(m.group(1)) * (1 if m.group(2) == "ms" else 1000)
    return {"var(--dur-1)": 80, "var(--dur-2)": 160, "var(--dur-3)": 240,
            "var(--dur-arrive)": 480}.get(value)


class OneVocabulary(unittest.TestCase):
    def test_legacy_token_names_are_gone_from_the_css(self):
        css = theme.styles()
        for name in _LEGACY:
            with self.subTest(name=name):
                self.assertNotRegex(css, rf"--{re.escape(name)}:")
                self.assertNotRegex(css, rf"var\(--{re.escape(name)}\)")

    def test_every_variable_the_builders_write_is_declared(self):
        css = theme.styles()
        declared = set(re.findall(r"--([\w-]+):", css))
        for path in _BUILDERS:
            for name in re.findall(r"var\(--([\w-]+)\)", path.read_text()):
                if "{" in name:
                    continue
                with self.subTest(file=path.name, name=name):
                    self.assertIn(name, declared)

    def test_builders_write_no_static_inline_styles(self):
        for path in _BUILDERS:
            for style in re.findall(r'style="([^"]*)"', path.read_text()):
                with self.subTest(file=path.name, style=style):
                    self.assertRegex(style, _ALLOWED_INLINE)


class Shape(unittest.TestCase):
    def setUp(self):
        self.rules = dict(_rules(theme.styles()))

    def test_buttons_are_console_keys_whose_labels_never_wrap(self):
        # Since 2026-11-13 every button is drawn like the console's keys (ADR-0009 addendum).
        body = self.rules[".btn"]
        self.assertIn("border-radius:var(--radius-sm)", body)
        self.assertIn("box-shadow:var(--bevel)", body)
        self.assertIn("white-space:nowrap", body)

    def test_surfaces_take_the_consoles_large_corner(self):
        # Superseded 2026-12-10 (C-7): "surfaces square" gave way to the console's corner,
        # --radius-md for every surface (ADR-0020 §1.3, as tokens.json ships it).
        # .table-scroll and .figure-card left with the Science rebuild (2026-12-10): nothing on
        # the site draws a data table or a figure card any more.
        # The feature card left on 2026-12-11 with Home's signal icons.
        for sel in (".drawing", ".member"):
            with self.subTest(selector=sel):
                self.assertIn("border-radius:var(--radius-md)", self.rules[sel])

    def test_product_windows_sit_on_a_hairline(self):
        # The hairlined surface that tables and figure cards had is now the product window's.
        self.assertRegex(theme.styles(), r"\.window\{margin:0;[^}]*border:1px solid var\(--line\)")


class TypeTokens(unittest.TestCase):
    def test_three_weights_except_the_wordmark(self):
        for sel, body in _rules(theme.styles()):
            if sel == ".brand-txt b":
                continue
            for weight in re.findall(r"font-weight:(\d+)", body):
                with self.subTest(selector=sel, weight=weight):
                    self.assertIn(weight, ("400", "500", "600"))

    def test_labels_and_small_text_use_the_console_tokens(self):
        # Superseded 2026-12-10 (C-3, C-6): the 0.14 em micro-label and the rem scale gave way
        # to the console's --type-label (+0.06 em) and fixed px type (test_site_type.py).
        css = theme.styles()
        self.assertIn("--track-caps:0.06em", css)
        self.assertIn("--type-small:400 13px/20px var(--font-sans)", css)


class Motion(unittest.TestCase):
    def test_interaction_uses_the_console_durations(self):
        # ADR-0020 §8: interaction on --dur-1/2/3; only an arrival may take --dur-arrive.
        for sel, body in _rules(theme.styles()):
            for decl in re.findall(r"transition:([^;}]+)", body):
                for part in decl.split(","):
                    bits = part.split()
                    if len(bits) < 2 or bits[1] == "0s":
                        continue
                    with self.subTest(selector=sel, transition=part.strip()):
                        self.assertIn(bits[1], ("var(--dur-1)", "var(--dur-2)", "var(--dur-3)")
                                      if bits[0] in _QUICK_PROPS or sel != "html.js-reveal .reveal"
                                      else ("var(--dur-arrive)",))

    def test_reduced_motion_keeps_only_colour_changes(self):
        css = theme.styles()
        self.assertRegex(css, r"@media \(prefers-reduced-motion:reduce\)\{\*,\*::before,\*::after\{"
                              r"transition-property:color,background-color,border-color,fill,stroke!important;"
                              r"animation:none!important\}")

    def test_arrivals_run_on_dur_arrive_and_stagger_by_dur_1(self):
        css = theme.styles()
        self.assertIn("html.js-reveal .page-head .wrap>*{animation:hero-rise var(--dur-arrive)", css)
        self.assertIn("html.js-reveal .hero-body>*{animation:hero-rise var(--dur-arrive)", css)
        self.assertIn("animation-delay:calc(var(--dur-1) * 3)", css)
        self.assertNotIn("* 4)", css)


class LayoutTokens(unittest.TestCase):
    def test_media_queries_use_only_the_consoles_breakpoints(self):
        # Superseded 2026-12-10 (C-1): compact under 640, medium 640-1023, expanded from 1024.
        allowed = {"639", "640", "1024"}
        for width in re.findall(r"@media\s*\((?:min|max)-width:(\d+)px\)", theme.styles()):
            with self.subTest(width=width):
                self.assertIn(width, allowed)

    def test_global_layers_use_the_z_index_scale(self):
        rules = dict(_rules(theme.styles()))
        self.assertIn("z-index:var(--z-sticky)", rules[".site-header"])
        self.assertIn("z-index:var(--z-tooltip)", rules[".skip"])
        self.assertIn("z-index:var(--z-dialog)", rules[".chat"])

    def test_nothing_floats_over_the_page_on_a_phone(self):
        # The floating chat button is gone (David, 2026-12-10), so no scroll padding is needed
        # to keep focus clear of it.
        self.assertNotIn("chat-fab", theme.styles())
        self.assertNotIn("scroll-padding-bottom", theme.styles())


if __name__ == "__main__":
    unittest.main()
