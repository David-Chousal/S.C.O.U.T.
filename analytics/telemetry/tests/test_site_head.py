"""Head metadata from the tokens, one theme (site audit S-28, ADR-0020 §4)."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from telemetry import analyze
from telemetry.site import build_site
from telemetry.site.theme.tokens import DAY_GROUND
from telemetry.tests.test_site import _records


class Head(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._tmp = tempfile.TemporaryDirectory()
        cls.out = Path(cls._tmp.name)
        build_site(analyze(_records(), mmm=28.0), cls.out)

    @classmethod
    def tearDownClass(cls):
        cls._tmp.cleanup()

    def test_every_page_carries_the_ground_colour_touch_icon_and_manifest(self):
        for page in ("index.html", "technology/index.html", "science/index.html", "about/index.html"):
            with self.subTest(page=page):
                html = (self.out / page).read_text()
                self.assertIn(f'<meta name="theme-color" content="{DAY_GROUND["bg"]}">', html)
                self.assertIn('rel="apple-touch-icon"', html)
                self.assertIn('rel="manifest"', html)

    def test_the_manifest_takes_its_colours_from_the_tokens_and_its_icon_exists(self):
        manifest = json.loads((self.out / "site.webmanifest").read_text())
        self.assertEqual(manifest["theme_color"], DAY_GROUND["bg"])
        self.assertEqual(manifest["background_color"], DAY_GROUND["bg"])
        for icon in manifest["icons"]:
            self.assertTrue((self.out / icon["src"]).exists(), icon["src"])


if __name__ == "__main__":
    unittest.main()
