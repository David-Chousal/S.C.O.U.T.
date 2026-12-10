"""The Buoy page (ADR-0021 §6, revamp plan step 3): a schematic, the packet, no carousel."""

from __future__ import annotations

import re
import struct
import sys
import unittest
from pathlib import Path

from telemetry.site.context import SiteContext
from telemetry.site.pages import buoy

_REPO = Path(__file__).resolve().parents[3]
_CTX = SiteContext(base="../", fonts_present=False, img_dir=None, ribbon=None, banner=None)


def _shore_field_sizes() -> list[int]:
    """Byte size of every field the shore codec packs, in order, CRC last."""
    sys.path.insert(0, str(_REPO / "shore"))
    try:
        from scout_shore import packet
    finally:
        sys.path.pop(0)
    codes = (packet._BODY_FORMAT + packet._CRC_FORMAT).replace("<", "")
    return [struct.calcsize("<" + code) for code in codes]


class Packet(unittest.TestCase):
    def test_the_fields_add_up_to_the_shore_codec_in_order(self):
        """Each displayed group is one or more consecutive codec fields, so the strip cannot
        drift from the packet the shore station decodes."""
        sizes = _shore_field_sizes()
        self.assertEqual(sum(sizes), 46)
        for name, size, _ in buoy.PACKET_FIELDS:
            taken = 0
            while taken < size:
                taken += sizes.pop(0)
            with self.subTest(field=name):
                self.assertEqual(taken, size)
        self.assertEqual(sizes, [])

    def test_the_strip_names_every_field_for_assistive_tech(self):
        html = buoy.body(_CTX)
        strip = re.search(r'<ol class="packet-strip".*?</ol>', html, re.S).group(0)
        self.assertEqual(strip.count('tabindex="0"'), len(buoy.PACKET_FIELDS))
        for name, _, _ in buoy.PACKET_FIELDS:
            self.assertIn(f"<b>{name}</b>", strip)

    def test_the_fields_are_also_a_table_for_touch(self):
        # A 1-byte field is 7 px wide at 375 px: the table is the equivalent control.
        html = buoy.body(_CTX)
        table = re.search(r"<summary>All 15 fields</summary><dl class=\"spec\">.*?</dl>", html, re.S)
        self.assertIsNotNone(table)
        self.assertEqual(table.group(0).count("<dt>"), len(buoy.PACKET_FIELDS))

    def test_every_width_class_has_a_rule(self):
        from telemetry.site import theme
        css = theme.styles()
        for size in {s for _, s, _ in buoy.PACKET_FIELDS} - {1}:
            with self.subTest(bytes=size):
                self.assertIn(f".pk-b{size}{{flex:{size}}}", css)


class Schematic(unittest.TestCase):
    def test_it_is_described_and_says_it_is_not_to_scale(self):
        html = buoy.body(_CTX)
        self.assertEqual(html.count('role="img" aria-label="Schematic of the S.C.O.U.T. buoy'), 2)
        self.assertIn("Not to scale.", buoy._SCHEMATIC_TITLE)
        self.assertIn("Schematic, not to scale.", html)
        steps = re.search(r'<ol class="ex-steps">.*?</ol>', html, re.S).group(0)
        for _, name, _ in buoy._PARTS:
            self.assertIn(f"<b>{name}</b>", steps)

    def test_each_part_and_its_line_share_one_step_of_the_scroll(self):
        from telemetry.site import theme
        css = theme.styles()
        for i, (cls, _, _) in enumerate(buoy._PARTS, start=1):
            with self.subTest(part=cls):
                self.assertRegex(css, rf"(\.{cls},)?\.ex-step:nth-child\({i}\)\{{animation-range:")

    def test_every_moving_part_has_its_keyframes(self):
        from telemetry.site import theme
        css = theme.styles()
        for cls, _, _ in buoy._PARTS:
            if cls == "ex-d":       # the float is the fixed reference
                continue
            with self.subTest(part=cls):
                self.assertIn(f"@keyframes {cls}{{", css)


class Hero(unittest.TestCase):
    def test_a_narrow_hero_moves_the_drawing_off_the_text(self):
        # The narrow rule must beat the base .blueprint rule, which comes later in the CSS:
        # at equal specificity it lost, and the drawing ran through the title on a phone.
        from telemetry.site import theme
        css = theme.styles()
        narrow = re.search(r"@container buoy-hero \(max-width:40rem\)\{(.*?)\}\}", css, re.S)
        self.assertIsNotNone(narrow)
        self.assertIn(".buoy-hero .blueprint{height:", narrow.group(1))


class Page(unittest.TestCase):
    def test_no_carousel_remains(self):
        self.assertNotIn("data-carousel", buoy.body(_CTX))
        self.assertFalse((_REPO / "analytics" / "telemetry" / "site" / "static" / "js"
                          / "carousel.js").exists())

    def test_the_stale_once_a_day_line_is_gone(self):
        # The old operating-cycle table said "1 packet / day" against facts.md's three slots.
        self.assertNotIn("1 packet / day", buoy.body(_CTX))


if __name__ == "__main__":
    unittest.main()
