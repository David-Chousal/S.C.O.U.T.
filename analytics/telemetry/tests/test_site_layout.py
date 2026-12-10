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


def _rule_body(selector: str) -> str:
    return "".join(_rules(selector))


def _media_matches(query: str, width: int) -> bool:
    """True if a width-only media query holds at ``width`` px; any other feature is skipped."""
    bounds = re.findall(r"\((min|max)-width:([0-9]+)px\)", query)
    if not bounds or re.sub(r"\((?:min|max)-width:[0-9]+px\)|and|\s", "", query):
        return False
    return all(width >= int(v) if k == "min" else width <= int(v) for k, v in bounds)


def _effective(selector: str, prop: str, width: int) -> str | None:
    """The value of ``prop`` for rules written with exactly ``selector`` (so equal specificity)
    that apply at ``width`` px: the last one in source order, as the cascade picks it."""
    winner, active, depth = None, [], 0
    for token in re.finditer(r"@[a-z]+\s*([^{]*)\{|([^{}]+)\{([^{}]*)\}|\}", CSS):
        if token.group(0).startswith("@"):
            depth += 1
            active.append(token.group(0).startswith("@media") and
                          _media_matches(token.group(1), width))
        elif token.group(2) is not None:
            if all(active) and selector in token.group(2).split(","):
                for decl in token.group(3).split(";"):
                    name, _, value = decl.partition(":")
                    if name.strip() == prop:
                        winner = value.strip()
        else:
            active.pop()
    return winner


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
        # The winning declaration, not the first match: a later desktop rule used to override the
        # phone one and leave four tracks at 375 px (CodeRabbit, PR #405).
        columns = _effective(".spec-row.spec-row-timeline", "grid-template-columns", 375)
        self.assertEqual(len(columns.split()), 2, columns)
        self.assertEqual(_effective(".spec-row-timeline dd:nth-of-type(2)", "text-align", 375),
                         "left")

    def test_the_about_timeline_keeps_four_columns_on_a_desktop(self):
        columns = _effective(".spec-row.spec-row-timeline", "grid-template-columns", 1280)
        self.assertEqual(len(columns.split()), 4, columns)
        self.assertEqual(_effective(".spec-row-timeline dd:nth-of-type(2)", "text-align", 1280),
                         "right")

    def test_the_doc_gutter_is_the_compact_one_on_a_phone(self):
        # ADR-0020 §6: 16 px below 640 px, 24 px from 640 px.
        self.assertEqual(_effective(".doc", "padding-inline", 375), "var(--space-4)")
        self.assertEqual(_effective(".doc", "padding-inline", 800), "var(--space-6)")
        self.assertEqual(_effective(".doc", "padding-inline", 1280), "var(--space-6)")

    def test_a_narrow_spec_list_stacks_by_its_own_width(self):
        self.assertRegex(_rule_body(".spec"), r"container:spec/inline-size")
        self.assertRegex(CSS, r"@container spec \(max-width:[0-9.]+rem\)\{\.spec-row\{"
                              r"grid-template-columns:1fr")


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
