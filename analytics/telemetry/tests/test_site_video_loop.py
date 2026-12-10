"""Looping scene video (ADR-0021 §1): muted, self-hosted, pausable, still under reduced motion."""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from telemetry.site import theme
from telemetry.site.components import video_loop
from telemetry.site.theme import colour, tokens

_JS = Path(__file__).resolve().parents[1] / "site" / "static" / "js" / "loop.js"


class Markup(unittest.TestCase):
    def setUp(self):
        self.html = video_loop("reef", base="../", label="Waves over a reef", width=1600,
                               height=900)

    def test_the_video_is_muted_looping_inline_and_never_autoplays_from_markup(self):
        video = re.search(r"<video[^>]*>", self.html).group(0)
        for attr in ("muted", "loop", "playsinline", 'preload="none"'):
            self.assertIn(attr, video)
        self.assertNotIn("autoplay", video)
        self.assertIn('poster="../assets/video/reef-poster.webp"', video)

    def test_it_is_self_hosted_with_an_h264_fallback(self):
        sources = re.findall(r'<source src="([^"]+)"', self.html)
        self.assertEqual(sources, ["../assets/video/reef.webm", "../assets/video/reef.mp4"])

    def test_the_pause_key_waits_for_the_script(self):
        self.assertIn('<button class="loop-key" type="button" aria-pressed="false" hidden>',
                      self.html)

    def test_it_is_described_for_assistive_tech(self):
        self.assertIn('aria-label="Waves over a reef"', self.html)


class Player(unittest.TestCase):
    def setUp(self):
        self.js = _JS.read_text()

    def test_reduced_motion_keeps_the_poster(self):
        self.assertRegex(self.js, r"if \(!video \|\| !key \|\| reduced\) return;")

    def test_it_plays_only_on_screen_and_respects_the_readers_pause(self):
        self.assertIn("onScreen && !heldByReader", self.js)
        self.assertIn("video.pause()", self.js)

    def test_the_key_says_what_it_will_do(self):
        self.assertIn('"Play video" : "Pause video"', self.js)


class KeySize(unittest.TestCase):
    def test_the_key_reaches_44_px_on_touch(self):
        coarse = re.search(r"@media \(pointer:coarse\)\{(.*?)\}\}", theme.styles(), re.S).group(1)
        rule = re.search(r"([^{}]*\.loop-key[^{}]*)\{([^}]*)\}", coarse)
        self.assertIsNotNone(rule)
        self.assertIn("min-height:var(--control-touch)", rule.group(2))


class KeyContrast(unittest.TestCase):
    def test_the_key_text_passes_aa_even_over_a_white_frame(self):
        css = theme.styles()
        share = int(re.search(r"\.loop-key\{[^}]*scrim-image\) (\d+)%", css).group(1)) / 100
        scrim = tokens.SHARED_COLOURS["scrim-image"][0]
        on_image = tokens.SHARED_COLOURS["on-image"][0]
        ground = colour.mix(scrim, share, "#ffffff")
        self.assertGreaterEqual(colour.wcag(on_image, ground), 4.5)


if __name__ == "__main__":
    unittest.main()
