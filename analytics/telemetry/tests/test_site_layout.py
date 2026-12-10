"""Layout rules that keep every site page inside the viewport (site audit S-30, DoD point 2).

Widths are checked in the browser at 320, 375 and 800 px; these tests pin the CSS causes found
there so they cannot come back.
"""

from __future__ import annotations

import re
import unittest

from telemetry.site import theme

CSS = theme.styles()


def _rules(selector: str) -> list[str]:
    return [body for sel, body in re.findall(r"([^{}]+)\{([^{}]*)\}", CSS)
            if selector in sel.split(",")]


class Overflow(unittest.TestCase):
    def test_a_figure_outside_the_hero_has_no_fixed_height(self):
        """A fixed height plus an aspect ratio derives the figure's width from its height,
        which pushed the Science figure to 953 px on a 375 px phone."""
        for body in _rules(".hero-figure"):
            self.assertNotRegex(body, r"(^|;)height:", body)

    def test_a_reference_list_wraps_long_links(self):
        """A bare DOI is one unbroken word, 338 px wide on a 320 px screen."""
        self.assertIn("overflow-wrap:anywhere", "".join(_rules(".refs")))

    def test_the_about_timeline_drops_to_two_columns_on_a_phone(self):
        phone = re.search(r"@media\(max-width:[0-9]+px\)\{[^@]*\.spec-row\.spec-row-timeline\{"
                          r"grid-template-columns:([^;}]+)", CSS)
        self.assertIsNotNone(phone)
        self.assertEqual(len(phone.group(1).split()), 2)


if __name__ == "__main__":
    unittest.main()
