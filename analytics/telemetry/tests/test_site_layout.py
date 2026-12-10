"""Layout rules that keep every site page inside the viewport (site audit S-30, DoD point 2).

Widths are checked in the browser at 320, 375 and 800 px; these tests pin the CSS causes found
there so they cannot come back.
"""

from __future__ import annotations

import re
import unittest

from telemetry.site import theme

CSS = theme.styles()


def _rules(selector: str) -> list[str]:
    return [body for sel, body in re.findall(r"([^{}]+)\{([^{}]*)\}", CSS)
            if selector in sel.split(",")]


class Overflow(unittest.TestCase):
    def test_a_figure_outside_the_hero_has_no_fixed_height(self):
        """A fixed height plus an aspect ratio derives the figure's width from its height,
        which pushed the Science figure to 953 px on a 375 px phone."""
        for body in _rules(".hero-figure"):
            self.assertNotRegex(body, r"(^|;)height:", body)

    def test_a_reference_list_wraps_long_links(self):
        """A bare DOI is one unbroken word, 338 px wide on a 320 px screen."""
        self.assertIn("overflow-wrap:anywhere", "".join(_rules(".refs")))

    def test_the_about_timeline_drops_to_two_columns_on_a_phone(self):
        phone = re.search(r"@media\(max-width:[0-9]+px\)\{[^@]*\.spec-row\.spec-row-timeline\{"
                          r"grid-template-columns:([^;}]+)", CSS)
        self.assertIsNotNone(phone)
        self.assertEqual(len(phone.group(1).split()), 2)


class Rhythm(unittest.TestCase):
    """ADR-0020 §6 and §7: the console scale and rhythm, cards that never lift."""

    def test_sections_are_spaced_by_the_section_token(self):
        for selector in (".section", ".section-sm"):
            with self.subTest(selector=selector):
                self.assertIn("padding-block:var(--space-section)", "".join(_rules(selector)))

    def test_text_runs_at_the_console_content_width(self):
        self.assertIn("max-width:var(--content)", "".join(_rules(".wrap")))

    def test_no_card_lifts_or_zooms_on_hover(self):
        for selector in (".card.hoverable:hover", ".pill:hover", ".drawing:hover", ".member:hover",
                         ".pill:hover img"):
            with self.subTest(selector=selector):
                self.assertNotIn("transform", "".join(_rules(selector)))

    def test_floating_cards_carry_a_hairline_and_the_float_shadow(self):
        for selector in (".card", ".pill", ".drawing", ".member"):
            with self.subTest(selector=selector):
                body = "".join(_rules(selector))
                self.assertIn("box-shadow:var(--shadow-float)", body)
                self.assertIn("border:1px solid var(--line)", body)


class Technology(unittest.TestCase):
    def test_the_rev_a_schematic_section_is_gone(self):
        # Removed 2026-12-10 (David): the Platform section ends with its spec rows.
        from telemetry.site.context import SiteContext
        from telemetry.site.pages import technology
        html = technology.body(SiteContext(base="../", fonts_present=False, img_dir=None,
                                           ribbon=None, banner=None))
        self.assertNotIn("Electrical design", html)
        self.assertNotIn("rev-a-schematic", html)


if __name__ == "__main__":
    unittest.main()
