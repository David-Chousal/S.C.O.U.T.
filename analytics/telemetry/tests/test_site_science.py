"""The Science page (revamp plan step 4): the method, worked; the sound, drawn; the check, shown."""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from telemetry.site import imagery, theme
from telemetry.site.context import SiteContext
from telemetry.site.pages import science

_STATIC = Path(__file__).resolve().parents[1] / "site" / "static"
_CTX = SiteContext(base="../", fonts_present=False, img_dir=None, ribbon=None, banner=None)
CSS = theme.styles()
HTML = science.body(_CTX)


class DegreeHeatingWeeks(unittest.TestCase):
    def test_only_hotspots_of_one_degree_or_more_accumulate(self):
        self.assertEqual(science.degree_heating_weeks(0.9, 12), 0.0)
        self.assertEqual(science.degree_heating_weeks(1.0, 4), 4.0)

    def test_the_window_is_twelve_weeks(self):
        self.assertEqual(science.degree_heating_weeks(2, 12), science.degree_heating_weeks(2, 20))

    def test_levels_follow_noaa_at_every_boundary(self):
        self.assertEqual(science.alert_level(0, 0)[0], "No Stress")
        self.assertEqual(science.alert_level(0.5, 0)[0], "Bleaching Watch")
        for name, start, _, _ in science.ALERT_LEVELS:
            self.assertEqual(science.alert_level(1.0, start)[0], name)
        self.assertEqual(science.alert_level(1.0, 7.9)[0], "Alert Level 1")

    def test_the_default_reads_alert_level_two(self):
        dhw = science.degree_heating_weeks(science.DEFAULT_HOTSPOT_C, science.DEFAULT_WEEKS)
        self.assertEqual(dhw, 9.0)
        self.assertIn("Alert Level 2", HTML)

    def test_the_script_mirrors_the_builder(self):
        js = (_STATIC / "js" / "dhw.js").read_text()
        rows = re.findall(r'\["([^"]+)", (\d+), "([^"]+)", "([\w-]+)"\]', js)
        self.assertEqual([(n, int(f), m, t) for n, f, m, t in rows],
                         [(n, f, m, t) for n, f, m, t in science.ALERT_LEVELS])
        self.assertIn(f"var SCALE = {science.DHW_SCALE_MAX};", js)

    def test_the_starting_tier_is_lit_and_the_script_moves_it(self):
        self.assertEqual(re.findall(r'<li data-tier="([\w-]+)" data-on>', HTML), ["alert-alert2"])
        self.assertIn('toggleAttribute("data-on"', (_STATIC / "js" / "dhw.js").read_text())

    def test_every_tier_has_a_colour(self):
        for *_, token in science.ALERT_LEVELS + (science.NO_STRESS, science.WATCH):
            self.assertIn(f"[data-tier={token}]{{background:var(--{token})}}", CSS)


class Sound(unittest.TestCase):
    def test_band_edges_match_the_spectrogram_axis(self):
        import math
        lo, hi = math.log(50), math.log(11_000)
        row = lambda hz: 1 - (math.log(hz) - lo) / (hi - lo)   # noqa: E731
        edges = [b[3] for b in science.BANDS] + [science.BANDS[-1][4]]
        self.assertAlmostEqual(edges[0], row(8_000), places=3)
        self.assertAlmostEqual(edges[1], row(1_000), places=3)
        self.assertAlmostEqual(edges[2], row(200), places=3)
        for (*_, bottom), (*_, top, _) in zip(science.BANDS, science.BANDS[1:]):
            self.assertEqual(bottom, top)

    def test_labels_sit_mid_band(self):
        at = dict(re.findall(r"\.band-label:nth-of-type\((\d)\)\{top:([\d.]+)%\}", CSS))
        self.assertEqual(len(at), len(science.BANDS))
        for i, (*_, top, bottom) in enumerate(science.BANDS, 1):
            self.assertAlmostEqual(float(at[str(i)]), 100 * (top + bottom) / 2, delta=0.06)

    def test_the_summary_is_fourteen_bytes(self):
        self.assertEqual(sum(int(s.split()[0]) for s, _ in science.SUMMARY_BYTES), 14)

    def test_the_image_is_committed(self):
        for name in ("sesoko-spectrogram.webp", "sesoko-spectrogram-1000.webp"):
            self.assertTrue((_STATIC / "img" / "science" / name).is_file(), name)


class Validation(unittest.TestCase):
    def test_the_figures_come_from_the_csv(self):
        n, sessions, r, pts = science.validation()
        self.assertEqual((n, sessions), (38, 8))
        self.assertEqual(round(r, 3), 0.993)   # the boat clip aside, as the validation doc reports
        self.assertEqual(len(pts), n)
        self.assertEqual(HTML.count('r="3.6"/>'), n)


class Honesty(unittest.TestCase):
    def test_numbers_are_called_illustrative_and_the_audio_published(self):
        self.assertIn("not a reading from the water", HTML)
        self.assertIn("has not yet recorded its own", HTML)

    def test_the_opening_photo_is_credited(self):
        self.assertIn("Science, the opening photograph", [w for w, *_ in imagery.credited(_STATIC / "img")])



class SciencePass(unittest.TestCase):
    """David, 2026-12-11: a taste pass on Science. Its last defaults now follow the site."""

    def test_the_references_are_a_labelled_disclosure_not_the_browser_triangle(self):
        css = theme.styles()
        self.assertIn(".how-details summary{list-style:none}", css)
        self.assertIn("::-webkit-details-marker{display:none}", css)
        self.assertIn('[open] summary::after{content:" \\2212"}', css)

    def test_the_method_links_sit_in_one_row_with_arrows(self):
        row = HTML[HTML.index('<p class="btn-row stack-6">'):]
        row = row[:row.index("</p>")]
        self.assertEqual(row.count('class="textlink"'), 2)
        self.assertEqual(row.count("<svg"), 2)
        self.assertIn('<summary class="micro-mono">References · ', HTML)


if __name__ == "__main__":
    unittest.main()
