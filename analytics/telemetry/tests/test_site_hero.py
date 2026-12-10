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
        from telemetry.site.context import SiteContext
        from telemetry.site.pages import credits
        body = credits.body(SiteContext(base="../", fonts_present=False, img_dir=IMG, ribbon=None,
                                        banner=None))
        self.assertIn("Sandy Ravaloniaina", body)
        self.assertIn("the Unsplash License", body)
        self.assertIn("the Ocean Image Bank licence", body)

    def test_the_credits_page_is_its_own_page_and_the_old_address_forwards(self):
        import tempfile
        from telemetry.site import build
        with tempfile.TemporaryDirectory() as d:
            out = build.build_site(None, d)
            self.assertTrue((out / "credits" / "index.html").exists())
            self.assertIn('location.replace("../credits/"', (out / "assets" / "credits.html").read_text())
            page = (out / "credits" / "index.html").read_text()
            self.assertNotRegex(page, r'<a [^>]*aria-current="page"')   # outside the menu: no link marked
            self.assertIn('href="../credits/">Credits</a>', page)

    def test_no_credit_is_laid_over_a_photograph(self):
        # David, 2026-12-10: every credit is on the Credits page instead.
        self.assertNotIn("pill-credit", CSS)

    def test_the_img_declares_the_files_real_size(self):
        media = imagery.hero("", IMG)
        self.assertIn('width="2400" height="1600"', media)


class HeroLayout(unittest.TestCase):
    def test_text_sits_on_the_left_of_the_wide_column(self):
        self.assertIn("text-align:left", _body(".hero"))
        self.assertIn("max-width:var(--content-wide)", _body(".hero-body"))
        self.assertIn("justify-content:flex-start", _body(".hero .btn-row"))


if __name__ == "__main__":
    unittest.main()
