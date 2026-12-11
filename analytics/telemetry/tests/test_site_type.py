"""Site type comes from the console's and ADR-0020's type tokens (site audit S-11 to S-14, S-38).

Every size a reader reads or acts on is a fixed console token; only the three brand headline
tokens are fluid, and their clamp() lives in the token, never in a rule (ADR-0020 §2).
"""

from __future__ import annotations

import re
import unittest

from telemetry.site import theme
from telemetry.tests.test_site_design_census import _strip_token_blocks, census

CSS = theme.styles()
RULES = _strip_token_blocks(CSS)


class TypeTokens(unittest.TestCase):
    def test_no_raw_size_line_height_or_tracking_remains(self):
        counts = census(CSS)
        for family in ("font-size", "line-height", "letter-spacing"):
            with self.subTest(family=family):
                self.assertEqual(counts[family], 0)

    def test_the_old_fluid_type_scale_is_gone(self):
        self.assertNotRegex(CSS, r"--text-(hero|display|h2|h3|lead|body|small|micro)\b")
        self.assertNotIn("--track-micro", CSS)

    def test_type_uses_clamp_only_inside_the_brand_tokens(self):
        self.assertNotRegex(RULES, r"(?<![\w-])font(-size)?:[^;}]*clamp\(")

    def test_labels_are_the_mono_label_token_in_caps(self):
        # Data-table headers left with the Science rebuild (2026-12-10): no page draws a table.
        for selector in (".eyebrow", ".footer-col h4"):  # .kicker left with the feature card, 2026-12-11
            with self.subTest(selector=selector):
                body = re.search(rf"{re.escape(selector)}\{{([^}}]*)\}}", CSS).group(1)
                self.assertIn("font:var(--type-label)", body)
                self.assertIn("letter-spacing:var(--track-caps)", body)


if __name__ == "__main__":
    unittest.main()
