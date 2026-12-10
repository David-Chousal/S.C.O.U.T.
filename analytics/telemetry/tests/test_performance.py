"""Tideline step 7: the performance budget (docs/engineering/design-system.md#performance-budget)."""

import unittest
import zlib
from pathlib import Path

from telemetry.site import assets, theme
from telemetry.site.layout import document

_STATIC = Path(__file__).resolve().parents[1] / "site" / "static"
_SITE = Path(__file__).resolve().parents[1] / "site"


class NoLottie(unittest.TestCase):
    def test_pages_load_no_animation_runtime(self):
        page = document(title="t", description="d", active="home", body="", base="")
        self.assertNotIn("lottie", page.lower())

    def test_the_runtime_and_animations_are_gone_from_the_bundle(self):
        self.assertFalse((_STATIC / "lottie").exists())

    def test_no_builder_still_asks_for_an_animation(self):
        for path in [*_SITE.glob("*.py"), *(_SITE / "pages").glob("*.py")]:
            with self.subTest(file=path.name):
                self.assertNotIn("data-lottie", path.read_text())


class InlineCss(unittest.TestCase):
    def setUp(self):
        self.css = theme.styles(base="", fonts_present=True)

    def test_ships_without_comments(self):
        self.assertNotIn("/*", self.css)

    def test_minifying_keeps_the_spaces_calc_needs(self):
        self.assertIn("calc(var(--topbar) * -1)", self.css)

    def test_minifying_keeps_descendant_combinators(self):
        self.assertIn("main :where(p,li,dd,td) a:not([class])", self.css)

    def test_transfers_within_the_budget(self):
        # The budget that crosses the network: ≤ 9.5 KB gzip (GitHub Pages serves gzip), raised
        # from 9 KB, and the raw ceiling from 40 KB, on 2026-11-13 for the console keys. The raw
        # ceiling only catches regressions; raw size is parse cost, which is negligible here.
        # Raised to 10.5 KB gzip and 46 KB raw on 2026-12-10 while the site carries both the
        # console's tokens and its legacy names (ADR-0020 migration step 6); the step that
        # deletes the legacy names (step 16) brings both back down.
        css = self.css.encode()
        self.assertLessEqual(len(zlib.compress(css, 9)), 10.5 * 1024)
        self.assertLessEqual(len(css), 46 * 1024)


class Images(unittest.TestCase):
    def test_every_photograph_has_an_avif(self):
        for photo in [*_STATIC.glob("img/*.jpg"), *_STATIC.glob("img/team/*.jpg")]:
            with self.subTest(photo=photo.name):
                self.assertTrue(photo.with_suffix(".avif").exists())

    def test_picture_offers_avif_before_webp(self):
        html = assets.picture('<img src="assets/img/hero.jpg" alt="">')
        self.assertLess(html.index('type="image/avif"'), html.index('type="image/webp"'))

    def test_the_hero_avif_is_within_budget(self):
        self.assertLessEqual((_STATIC / "img" / "hero.avif").stat().st_size, 120 * 1024)


if __name__ == "__main__":
    unittest.main()
