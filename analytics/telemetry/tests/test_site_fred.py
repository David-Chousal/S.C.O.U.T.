"""The site's chat is Fred, drawn as the console's Fred panel; About draws its phases as a timeline
(ADR-0020 §5, site audit S-37, revamp step 5). Fred's back end is not part of this: chat.js posts
only to CHAT_ENDPOINT (test_site.py)."""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from telemetry.site import theme
from telemetry.site.layout import chat_widget, header
from telemetry.site.pages import about
from telemetry.site.context import SiteContext

CSS = theme.styles()


def _body(selector: str) -> str:
    return "".join(b for s, b in re.findall(r"([^{}]+)\{([^{}]*)\}", CSS) if selector in s.split(","))


class Fred(unittest.TestCase):
    def test_the_one_launcher_says_fred(self):
        # One launcher, in the header at every width; the panel has no toggle of its own.
        labels = re.findall(r'class="chat-toggle[^"]*"[^>]*aria-label="([^"]+)"', header("", "home"))
        self.assertEqual(len(labels), 1)
        self.assertIn("Fred", labels[0])
        self.assertNotIn("chat-toggle", chat_widget(""))
        self.assertIn('<span class="nav-chat-label">Fred</span>', header("", "home"))

    def test_the_panel_is_a_console_surface_not_glass(self):
        panel = _body(".chat-panel")
        self.assertIn("background:var(--surface)", panel)
        self.assertIn("box-shadow:var(--shadow-pop)", panel)
        for selector in (".chat-panel", ".chat-glass", ".chat.chat-open .chat-glass"):
            self.assertNotIn("backdrop-filter", _body(selector))
        self.assertIn("background:var(--accent-soft)", _body(".chat-user"))


class PhaseTimeline(unittest.TestCase):
    def test_about_draws_phases_on_a_timeline_not_chips_or_badges(self):
        ctx = SiteContext(base="../", fonts_present=False, img_dir=None, ribbon=None, banner=None)
        html = about.body(ctx)
        self.assertNotIn('class="chip', html)
        self.assertNotIn('class="badge', html)
        self.assertIn('class="chart roadmap', html)
        self.assertNotIn(".chip", CSS)


class FredOnAPhone(unittest.TestCase):
    """David, 2026-12-10: the phone Fred was a support bubble over a floating card. It is now an
    icon in the header beside the burger, opening a full-screen sheet like the phone menu."""

    def setUp(self):
        css = CSS
        self.phone = css[css.index("html:has(.chat-open){overflow:hidden}") - 40:]

    def test_the_launcher_is_in_the_header_not_floating(self):
        self.assertNotIn("chat-fab", chat_widget(""))
        self.assertIn('class="chat-toggle nav-chat"', header("", "home"))
        phone = CSS[CSS.index("@media(max-width:639px){.wrap{padding-inline"):]
        self.assertIn(".nav-social{margin-left:auto}", phone)
        self.assertIn(".nav-burger{order:1}", phone)

    def test_the_phone_icon_is_drawn_to_the_burger(self):
        # 2-unit stroke on a 24-unit grid, drawn at 24 px on a phone, in the burger's ink; the
        # rules outrank the chat stylesheet's 16 px muted default, which loads later.
        nav = header("", "home")
        self.assertRegex(nav, r'class="chat-toggle nav-chat"[^>]*><svg viewBox="0 0 24 24"[^>]*stroke-width="2"')
        phone = CSS[CSS.index("@media(max-width:639px){.wrap{padding-inline"):]
        self.assertIn(".nav .nav-chat{color:var(--ink)}", phone)
        self.assertIn(".nav .nav-chat svg{width:var(--space-6);height:var(--space-6)}", phone)

    def test_the_panel_is_a_full_screen_sheet_over_a_still_page(self):
        self.assertIn(".chat-panel{inset:0;width:auto;height:100dvh;border:0;border-radius:0", self.phone)
        self.assertIn("env(safe-area-inset-bottom)", self.phone)

    def test_the_field_is_sixteen_pixels_so_ios_does_not_zoom(self):
        self.assertIn(".chat-input{font:var(--type-prose)}", self.phone)
        self.assertRegex(CSS, r"--type-prose:400 16px/")

    def test_opening_on_a_phone_does_not_raise_the_keyboard(self):
        js = (Path(__file__).resolve().parents[1] / "site" / "static" / "js" / "chat.js").read_text()
        self.assertIn("(phone && closeBtn ? closeBtn : input).focus()", js)


if __name__ == "__main__":
    unittest.main()
