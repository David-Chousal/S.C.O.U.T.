"""Word budgets per page (ADR-0021 §3, revamp plan §3.1).

Counts the words a reader sees in each page's ``<main>`` (scripts, styles, inline SVG and
``<noscript>`` copies excluded). As in the design census, a ceiling may fall but never rise: it
starts at the page's count when the budget was adopted and drops to the budget when that page's
revamp step lands. Text cut from a page moves to the engineering docs, linked from the scene.
"""

from __future__ import annotations

import html
import re
import unittest
from pathlib import Path

from telemetry.site.context import SiteContext
from telemetry.site.pages import about, buoy, home, science

_IMG = Path(__file__).resolve().parents[1] / "site" / "static" / "img"
_CTX = SiteContext(base="../", fonts_present=False, img_dir=_IMG, ribbon=None, banner=None)
_PAGES = {"home": home, "buoy": buoy, "science": science, "about": about}

# ADR-0021 §3.
BUDGET = {"home": 450, "buoy": 800, "science": 700, "about": 600}

# Counted 2026-12-10, when the budgets were adopted. Lower a ceiling when a step cuts words;
# set it to BUDGET when that page's step lands; never raise one.
CEILING = {"home": 450, "buoy": 800, "science": 1353, "about": 726}

_HIDDEN = re.compile(r"<noscript>.*?</noscript>|<script.*?</script>|<style.*?</style>|<svg.*?</svg>",
                     re.S)


# A block hidden from assistive tech is a picture of data, not prose (the packet's hex dump):
# its bytes are not words a reader reads.
_ARIA_HIDDEN = re.compile(r'<(div|span|p)\b[^>]*aria-hidden="true"[^>]*>.*?</\1>', re.S)


def words(body_html: str) -> int:
    """Words a reader sees in a page body."""
    text = re.sub(r"<[^>]+>", " ", _ARIA_HIDDEN.sub(" ", _HIDDEN.sub(" ", body_html)))
    return len(html.unescape(text).split())


class WordBudget(unittest.TestCase):
    def test_no_page_grows_past_its_ceiling(self):
        for name, page in _PAGES.items():
            with self.subTest(page=name):
                self.assertLessEqual(words(page.body(_CTX)), CEILING[name])

    def test_ceilings_only_move_toward_the_budget(self):
        for name in _PAGES:
            with self.subTest(page=name):
                self.assertGreaterEqual(CEILING[name], BUDGET[name])

    def test_the_counter_skips_what_a_reader_does_not_read(self):
        sample = ("<p>Three plain words</p><script>var a = 1;</script>"
                  "<noscript><p>copy copy</p></noscript><svg><text>label</text></svg>"
                  '<div class="pk-hex" aria-hidden="true"><span>05</span><span>01</span></div>')
        self.assertEqual(words(sample), 3)


if __name__ == "__main__":
    unittest.main()
