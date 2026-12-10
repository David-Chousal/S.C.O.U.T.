"""Site keys, targets and focus follow the console's controls (site audit S-19, S-24 to S-27, S-33).

Keys are 32 px, calls to action 40 px (44 on a coarse pointer); every icon link is at least
24 × 24 (44 on touch); one focus ring; selection, forced colours and scrollbars as the console.
"""

from __future__ import annotations

import re
import unittest

from telemetry.site import theme

CSS = theme.styles()


def _body(selector: str) -> str:
    return "".join(b for s, b in re.findall(r"([^{}]+)\{([^{}]*)\}", CSS) if selector in s.split(","))


class Keys(unittest.TestCase):
    def test_a_key_is_the_console_control_height_with_its_bevel(self):
        body = _body(".btn")
        for decl in ("height:var(--control)", "box-shadow:var(--bevel)", "border-radius:var(--radius-sm)"):
            with self.subTest(decl=decl):
                self.assertIn(decl, body)

    def test_calls_to_action_are_the_large_control(self):
        self.assertRegex(CSS, r"\.hero \.btn,\.cta \.btn,\.live-band \.btn\{height:var\(--control-lg\)")

    def test_coarse_pointers_get_touch_sized_targets(self):
        coarse = re.search(r"@media \(pointer:coarse\)\{(.*?)\}\}", CSS, re.S)
        self.assertIsNotNone(coarse)
        self.assertIn("var(--control-touch)", coarse.group(1))


class Targets(unittest.TestCase):
    def test_icon_links_are_at_least_the_small_control(self):
        for selector in (".nav-social a", ".nav-chat", ".footer-social a", ".carousel-dot"):
            with self.subTest(selector=selector):
                body = _body(selector)
                self.assertRegex(body, r"(min-)?width:var\(--control(-sm)?\)")
                self.assertRegex(body, r"(min-)?height:var\(--control(-sm)?\)")


    def test_text_links_outside_a_sentence_are_at_least_the_small_control_tall(self):
        for selector in (".textlink", ".footer-base a"):
            with self.subTest(selector=selector):
                self.assertIn("min-height:var(--control-sm)", _body(selector))


class Focus(unittest.TestCase):
    def test_one_focus_ring(self):
        self.assertIn(":focus-visible{outline:2px solid var(--color-focus);outline-offset:2px}", CSS)
        self.assertNotIn(".member:focus-visible{outline", CSS)

    def test_no_outline_is_removed_without_a_ring_in_its_place(self):
        self.assertIn(".chat-field:focus-within{", CSS)
        self.assertIn("box-shadow:var(--ring)", _body(".chat-field:focus-within"))

    def test_selection_forced_colours_and_scrollbars_follow_the_console(self):
        self.assertIn("::selection{background:var(--accent-soft);color:var(--ink)}", CSS)
        self.assertIn("@media (forced-colors:active)", CSS)
        self.assertIn("scrollbar-color:var(--line) transparent", CSS)


if __name__ == "__main__":
    unittest.main()
