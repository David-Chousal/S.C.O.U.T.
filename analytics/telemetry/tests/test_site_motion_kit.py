"""The revamp's motion kit (ADR-0021 §1, revamp plan §3.3).

Every effect is scroll-scrubbed, animates only clip-path or opacity, and rests in its finished
state, so no reader is ever left with half-drawn content.
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from telemetry.site.components import scene
from telemetry.site.theme import motion

_JS = Path(__file__).resolve().parents[1] / "site" / "static" / "js" / "reveal.js"


def _kit() -> str:
    start = motion.CSS.index("@supports (animation-timeline:view())")
    return motion.CSS[start:motion.CSS.index("/* Reduced motion keeps colour")]


class Css(unittest.TestCase):
    def test_every_effect_is_behind_view_timeline_support_and_no_preference(self):
        kit = _kit()
        self.assertTrue(kit.startswith("@supports (animation-timeline:view())"))
        self.assertIn("@media (prefers-reduced-motion:no-preference)", kit)
        for name in ("fx-fill", "fx-wipe", "fx-step"):
            with self.subTest(effect=name):
                self.assertIn(f"@keyframes {name}", kit)

    def test_the_kit_animates_only_clip_path_and_opacity(self):
        for frames in re.findall(r"@keyframes fx-[\w-]+\{(.*?\})\}", _kit(), re.S):
            props = set(re.findall(r"([a-z-]+):", frames))
            self.assertLessEqual(props, {"clip-path", "opacity"}, frames)

    def test_every_effect_ends_its_range_by_cover_20(self):
        for rng in re.findall(r"animation-range:([^;}]+)", _kit()):
            self.assertTrue(rng.strip().endswith("cover 20%"), rng)

    def test_the_fill_copy_is_hidden_from_assistive_tech(self):
        self.assertIn('content:attr(data-text) / ""', _kit())


class Markup(unittest.TestCase):
    def test_a_scene_headline_carries_its_plain_text_for_the_fill(self):
        html = scene(eyebrow="E", title="Reefs &amp; <em>heat</em>", media="<img alt=''>")
        self.assertIn('<h2 class="fx-fill" data-text="Reefs &amp; heat">', html)


class CountUp(unittest.TestCase):
    def setUp(self):
        self.js = _JS.read_text()

    def test_counts_only_when_motion_is_allowed_and_keep_the_written_value(self):
        before_count = self.js.index("countUp();")
        self.assertLess(self.js.index("revealAll();\n      return;"), before_count)
        self.assertIn("k < 1 ? (target * eased)", self.js)
        self.assertIn(": text;", self.js)

    def test_counts_once(self):
        self.assertIn("io.unobserve(entries[i].target)", self.js)


if __name__ == "__main__":
    unittest.main()
