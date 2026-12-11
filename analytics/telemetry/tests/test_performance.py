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
        self.assertIn("main :where(p,li,dd,td) a:is(:not([class]),.textlink)", self.css)

    def test_transfers_within_the_budget(self):
        # The budget that crosses the network: ≤ 9.5 KB gzip (GitHub Pages serves gzip), raised
        # from 9 KB, and the raw ceiling from 40 KB, on 2026-11-13 for the console keys. The raw
        # ceiling only catches regressions; raw size is parse cost, which is negligible here.
        # Lowered to 9 KB gzip and 40 KB raw on 2026-12-10, once the site declared the console's
        # tokens and nothing else (ADR-0020 migration, step 16: 38.1 KB raw, 8.0 KB gzip).
        # Raw ceiling raised from 40 KB to 44 KB on 2026-12-10 for the revamp's scene and motion
        # foundations (ADR-0021, plan step 1). Raised again the same day to 48 KB raw and 10 KB
        # gzip for the Buoy page David asked to be richer (hero art, pinned sequence, product
        # windows, blueprints): 46.3 KB and 9.6 KB then. Raw raised to 50 KB (gzip held at 10 KB)
        # for the Science rebuild (plan step 4): its interactive needs NOAA's eight alert colours;
        # the retired sticky-split, callout, table and figure-card rules paid for the rest. Lower
        # them when About drops the bento and doc-sidebar rules its scenes replace (step 5).
        # The bento grid left on 2026-12-11 (Home's console row is a flex row now).
        css = self.css.encode()
        self.assertLessEqual(len(zlib.compress(css, 9)), 10 * 1024)
        self.assertLessEqual(len(css), 50 * 1024)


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



class HomeFirstPaint(unittest.TestCase):
    """Home is scenes since ADR-0021: no carousel, so no photograph rides along on first paint
    except the hero. Every scene photograph below the hero is lazy."""

    def test_only_the_hero_photograph_loads_eagerly(self):
        import re
        from telemetry.site.context import SiteContext
        from telemetry.site.pages import home
        html = home.body(SiteContext(base="", fonts_present=False, img_dir=_STATIC / "img",
                                     ribbon=None, banner=None))
        imgs = re.findall(r"<img [^>]*>", html)
        eager = [i for i in imgs if 'loading="lazy"' not in i]
        self.assertEqual(len(eager), 1, eager)
        self.assertIn("hero", eager[0])
        self.assertNotIn("data-carousel", html)


class WidthVariants(unittest.TestCase):
    """Phones fetch a narrower photograph (ADR-0021, revamp plan §3.5); the manifest the encoder
    writes and the files it names must agree."""

    def setUp(self):
        import json
        self.img = _STATIC / "img"
        self.manifest = json.loads((self.img / "variants.json").read_text())

    def test_every_photograph_has_a_manifest_entry(self):
        self.assertEqual(sorted(self.manifest), sorted(p.stem for p in self.img.glob("*.jpg")))

    def test_every_listed_variant_exists_and_is_smaller_than_the_original(self):
        for name, widths in self.manifest.items():
            *narrow, _full = widths
            for width in narrow:
                for ext in ("avif", "webp"):
                    with self.subTest(file=f"{name}-{width}.{ext}"):
                        variant = self.img / f"{name}-{width}.{ext}"
                        self.assertTrue(variant.exists())
                        self.assertLess(variant.stat().st_size,
                                        (self.img / f"{name}.{ext}").stat().st_size)

    def test_no_variant_file_is_missing_from_the_manifest(self):
        import re
        listed = {f"{n}-{w}" for n, ws in self.manifest.items() for w in ws[:-1]}
        on_disk = {p.stem for p in self.img.glob("*-*.*") if re.search(r"-\d+$", p.stem)}
        self.assertEqual(on_disk, listed)

    def test_picture_offers_the_widths_with_sizes(self):
        html = assets.picture('<img src="assets/img/hero.jpg" alt="">', assets.SIZES_FULL)
        self.assertIn('srcset="assets/img/hero-640.avif 640w', html)
        self.assertIn('sizes="100vw"', html)

    def test_a_photograph_without_variants_keeps_a_single_source(self):
        html = assets.picture('<img src="assets/img/team/x.jpg" alt="">')
        self.assertIn('srcset="assets/img/team/x.avif"', html)
        self.assertNotIn("sizes=", html)


if __name__ == "__main__":
    unittest.main()
