"""Site links follow the console's link (ADR-0020 §5, plan step 14), with one rule of the site's
own: a link inside running text keeps its underline (David, 2026-12-10).

The console's link is the accent colour alone, underlined on hover. Inside a paragraph that
would leave a link distinguishable from the text by colour alone, at 2.29:1 against ink, below
WCAG 1.4.1's 3:1 (technique G183), so running-text links are underlined at rest.
"""

from __future__ import annotations

import re
import unittest

from telemetry.site import theme
from telemetry.site.theme import tokens
from telemetry.site.theme.colour import wcag

CSS = theme.styles()


def _body(selector: str) -> str:
    return "".join(b for s, b in re.findall(r"([^{}]+)\{([^{}]*)\}", CSS) if s.strip() == selector)


class Links(unittest.TestCase):
    def test_a_link_is_the_accent_with_no_underline_at_rest(self):
        body = _body("a")
        self.assertIn("color:var(--accent)", body)
        self.assertIn("text-decoration:none", body)

    def test_a_plain_link_in_the_page_underlines_on_hover_and_never_fades(self):
        self.assertIn("text-decoration:underline", _body("main a:not([class]):hover"))
        self.assertNotRegex(CSS, r"(?<![\w-])a:hover\{[^}]*opacity")

    def test_header_and_footer_links_never_underline_on_hover(self):
        # The nav and footer change colour on hover, as the console's menus do (David, 2026-12-10).
        self.assertNotRegex(CSS, r"(?:^|[{}])a:not\(\[class\]\):hover\{")
        for selector in (".nav-links a:hover", ".footer-col a:hover"):
            with self.subTest(selector=selector):
                self.assertNotIn("underline", _body(selector))

    def test_a_link_in_running_text_keeps_its_underline(self):
        body = _body("main :where(p,li,dd,td) a:is(:not([class]),.textlink)")
        self.assertIn("text-decoration:underline", body)

    def test_a_classed_text_link_inside_a_sentence_is_underlined_too(self):
        # Technology's README link is a .textlink inside a paragraph (CodeRabbit, PR #405).
        from telemetry.site.context import SiteContext
        from telemetry.site.pages import technology
        html = technology.body(SiteContext(base="../", fonts_present=False, img_dir=None,
                                           ribbon=None, banner=None))
        before = html[:html.index('<a class="textlink" href="https://github.com/David-Chousal/'
                                  'S.C.O.U.T./blob/main/mechanical/simulations/buoy-stability')]
        self.assertGreater(before.rfind("<p>"), before.rfind("</p>"), "README link is in a <p>")
        self.assertIn("text-decoration:underline",
                      _body("main :where(p,li,dd,td) a:is(:not([class]),.textlink)"))

    def test_the_in_prose_ratio_is_why_the_underline_stays(self):
        # Reported, not hidden: if the accent or ink ever reaches 3:1 the rule can be revisited.
        ratio = wcag(tokens.hex_of("color-accent"), tokens.hex_of("color-text"))
        self.assertLess(ratio, 3.0, f"accent against ink is {ratio:.2f}:1")


if __name__ == "__main__":
    unittest.main()
