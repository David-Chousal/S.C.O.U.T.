"""Tideline step 8: the instrument layer on the authored pages.

The hero carries live status only once real packets exist, the slot rule
divides sections as the transmit schedule, the Buoy page opens with a spec block whose every value
traces to docs/hub/facts.md, and no page still says the buoy transmits once a day.
"""

import re
import unittest
from pathlib import Path

from telemetry.site import context, theme
from telemetry.site.pages import buoy, home

_REPO = Path(__file__).resolve().parents[3]
_SITE = Path(__file__).resolve().parents[1] / "site"


def _ctx() -> context.SiteContext:
    return context.SiteContext(base="", fonts_present=False, img_dir=None, ribbon=None,
                               banner=None)


def _facts_row(label: str) -> str:
    facts = (_REPO / "docs" / "hub" / "facts.md").read_text()
    row = re.search(rf"^\| {re.escape(label)} \|(.*)$", facts, re.M)
    return row.group(1) if row else ""


class SlotDivider(unittest.TestCase):
    def test_buoy_carries_the_schedule_rule(self):
        # Home dropped its slot rule when it became scenes (ADR-0021); since 2026-12-11 its day
        # chart draws the three sends, ten minutes after the 00, 08 and 16 h clips.
        html = buoy.body(_ctx())
        self.assertIn('class="slot-divider"', html)
        self.assertIn("00:10 · 08:10 · 16:10 UTC", html)
        sends = re.search(r'<g class="day-send"[^>]*>(.*?)</g>', home.body(_ctx())).group(1)
        self.assertEqual(sends.count("<line"), 3)

    def test_the_marketing_rule_never_claims_a_packet_arrived(self):
        divider = re.search(r'<div class="slot-divider".*?</div>', buoy.body(_ctx()),
                            re.S).group(0)
        self.assertNotIn("got", divider)


class SpecBlock(unittest.TestCase):
    def test_buoy_opens_with_the_spec_block(self):
        html = buoy.body(_ctx())
        # Since the scenes rebuild (ADR-0021) the schematic comes first; the spec table still
        # comes before the packet and everything below it.
        self.assertLess(html.index('class="spec-block'), html.index('id="packet"'))

    def test_every_value_traces_to_its_facts_row(self):
        for label, value, fact, evidence in buoy.SPEC:
            row = _facts_row(fact)
            with self.subTest(label=label):
                self.assertTrue(row, f"facts.md has no row '{fact}'")
                for token in evidence:
                    self.assertIn(token, row)

    def test_values_are_set_in_tabular_sans(self):
        # Values are sans and tabular, as the console sets them (C-5), not the mono face. Since
        # 2026-12-10 the sheet is in groups, one spec-block each, every SPEC value in one of them.
        blocks = re.findall(r'<dl class="spec-block.*?</dl>', buoy.body(_ctx()), re.S)
        self.assertEqual(sum(b.count("<dd>") for b in blocks), len(buoy.SPEC))
        self.assertRegex(theme.styles(), r"\.spec-block dd\{[^}]*font-variant-numeric:tabular-nums")


class Cadence(unittest.TestCase):
    def test_no_page_says_the_buoy_transmits_once_a_day(self):
        for path in [*_SITE.glob("*.py"), *(_SITE / "pages").glob("*.py")]:
            text = path.read_text().lower()
            with self.subTest(file=path.name):
                self.assertNotIn("once a day", text)
                self.assertNotIn("1 transmission / day", text)
                self.assertNotIn("single small packet per day", text)

    def test_no_page_names_a_raspberry_pi_as_the_shore_station(self):
        # Replaced by an ESP32-S3 base station on 2026-09-24 (facts.md; SCO-214).
        for path in [*_SITE.glob("*.py"), *(_SITE / "pages").glob("*.py")]:
            with self.subTest(file=path.name):
                self.assertNotIn("raspberry", path.read_text().lower())

    def test_feature_cards_emit_no_unstyled_wrapper(self):
        # `card-figure` never had a CSS rule (SCO-215); the glyph sits directly in the card.
        from telemetry.site import components
        self.assertNotIn("card-figure", components.feature_card("chip", "k", "t", "b"))

    def test_buoy_states_the_three_slots(self):
        self.assertIn("00:10, 08:10 and 16:10 UTC", buoy.body(_ctx()))


if __name__ == "__main__":
    unittest.main()
