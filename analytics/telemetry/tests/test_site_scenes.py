"""Scenes, the unit of a revamped page (ADR-0021 §3): one visual, one headline, one line."""

from __future__ import annotations

import re
import unittest

from telemetry.site import theme
from telemetry.site.components import SCENE_LINE_WORDS, scene

CSS = theme.styles()


def _body(selector: str) -> str:
    return "".join(b for s, b in re.findall(r"([^{}]+)\{([^{}]*)\}", CSS)
                   if selector in s.split(","))


class Markup(unittest.TestCase):
    def test_a_split_scene_puts_its_visual_beside_the_text(self):
        html = scene(eyebrow="E", title="T", media="<img alt=''>", line="One line.")
        self.assertIn('class="scene scene-split scene-start"', html)
        inner = html[html.index('class="scene-inner'):]
        self.assertIn('class="scene-media"', inner)
        self.assertEqual(html.count("<h2"), 1)

    def test_a_full_scene_puts_its_visual_behind_the_section(self):
        html = scene(eyebrow="E", title="T", media="<img alt=''>", layout="full", side="end")
        self.assertLess(html.index('class="scene-media"'), html.index('class="scene-inner'))
        self.assertIn("scene-full scene-end", html)

    def test_a_scene_refuses_a_paragraph_for_a_line(self):
        with self.assertRaises(ValueError):
            scene(eyebrow="E", title="T", media="<img alt=''>",
                  line=" ".join(["word"] * (SCENE_LINE_WORDS + 1)))

    def test_a_scene_needs_a_visual_and_a_known_layout(self):
        with self.assertRaises(ValueError):
            scene(eyebrow="E", title="T", media="")
        with self.assertRaises(ValueError):
            scene(eyebrow="E", title="T", media="<img alt=''>", layout="grid")
        with self.assertRaises(ValueError):
            scene(eyebrow="E", title="T", media="<img alt=''>", side="left")


class Styles(unittest.TestCase):
    def test_a_dark_scene_sets_its_text_on_the_image_tokens(self):
        body = _body(".scene-full")
        self.assertIn("--ink:var(--on-image)", body)
        self.assertIn("--ink-muted:var(--on-image-muted)", body)
        self.assertIn("--focus:var(--on-image)", body)

    def test_a_split_scene_wraps_by_its_own_width_not_a_new_breakpoint(self):
        self.assertIn("minmax(min(100%,24rem),1fr)", _body(".scene-split .scene-inner"))
        from telemetry.site.theme import scenes
        self.assertNotRegex(scenes.CSS, r"@media[^{]*width")


if __name__ == "__main__":
    unittest.main()
