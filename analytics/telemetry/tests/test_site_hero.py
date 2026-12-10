"""The Home hero: Sandy Ravaloniaina's coral on Unsplash, text set on its empty left side
(David, 2026-12-10; ADR-0020 §11, SpaceX as the bar for photographs)."""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from telemetry.site import imagery, theme

IMG = Path(__file__).resolve().parents[1] / "site" / "static" / "img"
CSS = theme.styles()


def _body(selector: str) -> str:
    return "".join(b for s, b in re.findall(r"([^{}]+)\{([^{}]*)\}", CSS) if s.strip() == selector)


class HeroPhoto(unittest.TestCase):
    def test_the_hero_is_the_unsplash_coral_with_its_licence(self):
        self.assertEqual(imagery.HERO.photographer, "Sandy Ravaloniaina")
        self.assertEqual(imagery.HERO.source, "Unsplash")
        self.assertIn("Unsplash License", imagery.HERO.licence)

    def test_the_credits_page_names_each_photos_own_licence(self):
        body = imagery.credits_page_body(IMG)
        self.assertIn("Sandy Ravaloniaina", body)
        self.assertIn("used under the Unsplash License", body)
        self.assertIn("used under the Ocean Image Bank licence", body)

    def test_the_img_declares_the_files_real_size(self):
        media, _ = imagery.hero("", IMG)
        self.assertIn('width="2400" height="1600"', media)


class HeroLayout(unittest.TestCase):
    def test_text_sits_on_the_left_of_the_wide_column(self):
        self.assertIn("text-align:left", _body(".hero"))
        self.assertIn("max-width:var(--content-wide)", _body(".hero-body"))
        self.assertIn("justify-content:flex-start", _body(".hero .btn-row"))


if __name__ == "__main__":
    unittest.main()
