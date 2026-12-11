"""WCAG 2.2 AA on the site's light ground (Tideline step 4), checked from the emitted CSS and markup.

Text colours are resolved through the custom-property chain in the ``:root`` blocks, so a token
that drifts below 4.5:1 fails here rather than in an audit. Rules that paint on a dark or
photographic ground (the hero, the ink card, image captions, the chat glass) are excluded: their
contrast is measured against the photograph or the night tokens elsewhere.
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from telemetry.site import theme
from telemetry.site.layout import header
from telemetry.site.theme import colour, tokens

_JS = Path(__file__).resolve().parents[1] / "site" / "static" / "js"
_DARK_GROUND = re.compile(
    r"\.hero|card-ink|\.chat|\.pill|at-top|::selection|\.skip|btn-primary|figcaption|"
    r"\.drawing|\.scene-full|\.loop-key|\.window-dark|\.blueprints|\.buoy-hero")
_GROUNDS = (tokens.hex_of("color-canvas"), tokens.hex_of("color-surface"))


def _rules(css: str):
    for sel, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        yield sel.strip().split("\n")[-1].strip(), body


def _root_properties(css: str) -> dict:
    props = {}
    for sel, body in _rules(css):
        if sel == ":root":
            props.update(re.findall(r"--([\w-]+):([^;]+);?", body))
    return props


def _resolve(value: str, props: dict) -> str | None:
    """A ``var(--x)`` chain to an opaque hex, or None if it is not a plain opaque colour."""
    for _ in range(10):
        value = value.strip()
        m = re.fullmatch(r"var\(--([\w-]+)\)", value)
        if not m:
            break
        value = props.get(m.group(1), "")
    return value if re.fullmatch(r"#[0-9a-fA-F]{6}", value) else None


class TextContrastOnTheLightGround(unittest.TestCase):
    def test_every_text_colour_passes_aa_on_canvas_and_surface(self):
        css = theme.styles()
        props = _root_properties(css)
        for sel, body in _rules(css):
            if _DARK_GROUND.search(sel):
                continue
            # Text that sits on its own opaque fill (a filled badge) is checked against that fill.
            own = re.search(r"(?<![-\w])background:([^;}]+)", body)
            own_ground = _resolve(own.group(1), props) if own else None
            grounds = (own_ground,) if own_ground else _GROUNDS
            for value in re.findall(r"(?<![-\w])color:([^;}]+)", body):
                hexval = _resolve(value, props)
                if hexval is None:
                    continue
                for ground in grounds:
                    with self.subTest(selector=sel, colour=value.strip(), ground=ground):
                        self.assertGreaterEqual(colour.wcag(hexval, ground), 4.5)

    def test_faint_is_retired(self):
        self.assertNotIn("--faint", theme.styles())

    def test_alert_text_on_its_badge_tint_passes_aa(self):
        surface = tokens.hex_of("color-surface")
        for level, text in tokens.ALERT_TEXT.items():
            with self.subTest(level=level):
                tint = colour.mix(text, 0.12, surface)
                self.assertGreaterEqual(colour.wcag(text, tint), 4.5)


class Edges(unittest.TestCase):
    def test_buttons_and_inputs_are_edged_at_three_to_one(self):
        css = theme.styles()
        self.assertRegex(css, r"\.btn\{[^}]*border:1px solid var\(--line-strong\)")
        self.assertRegex(css, r"\.chat-field\{[^}]*border:1px solid var\(--(color-)?line-strong\)")


class Links(unittest.TestCase):
    def test_links_in_running_text_are_underlined(self):
        self.assertRegex(theme.styles(),
                         r"main :where\(p,li,dd,td\) a:is\(:not\(\[class\]\),\.textlink\)\{"
                         r"text-decoration:underline")


class MinimumTextSize(unittest.TestCase):
    # SVG chart axis labels scale with the chart's viewBox, so CSS cannot floor them; the
    # chart rebuild (migration step 6) sets them in screen pixels.
    _DEFERRED = {".chart .ax"}

    def test_no_text_below_twelve_pixels(self):
        for sel, body in _rules(theme.styles()):
            if sel in self._DEFERRED:
                continue
            for size in re.findall(r"font-size:([\d.]+)(rem|px)\b", body):
                with self.subTest(selector=sel, size="".join(size)):
                    px = float(size[0]) * (16 if size[1] == "rem" else 1)
                    self.assertGreaterEqual(px, 12)


class HeaderOverHero(unittest.TestCase):
    def test_scrim_top_stop_and_nav_text_carry_the_measured_values(self):
        css = theme.styles()
        # Measured as rgba(8,16,21,.62) under foam at .92; since 2026-12-10 the same stop on the
        # shared abyss scrim, and the nav at full --on-image, which only raises the contrast.
        self.assertIn("linear-gradient(180deg,color-mix(in srgb,var(--scrim-image) 62%,transparent) 0%", css)
        self.assertRegex(css, r":is\(\.brand,\.nav-chat,\.nav-burger\)\{color:var\(--on-image\)\}")

    def test_header_floats_over_the_hero_at_every_width_but_not_with_the_menu_open(self):
        # David, 2026-12-10: a phone's header is clear over a dark hero, as on desktop. An open
        # phone menu brings the sand bar back, so the drop-down's links keep their dark type.
        css = theme.styles()
        self.assertIn("html.at-top body:has(.hero-sentinel) .site-header:not(:has(.nav-toggle:checked))"
                      "{background:transparent", css)
        start = css.index("@media(min-width:640px){html.at-top")
        self.assertIn(":is(.nav-links a,.nav-social a)", css[start:start + 300])
        self.assertNotRegex(css[:start], r"html\.at-top[^{]*\.nav-links a[,{]")

    def test_the_header_is_the_console_top_bar_the_hero_pulls_up_by(self):
        # One height at every width (ADR-0020 §5): the hero pulls up by exactly --topbar.
        css = theme.styles()
        self.assertIn("min-height:var(--topbar)", css)
        self.assertIn("margin-top:calc(var(--topbar) * -1)", css)
        self.assertNotIn("--nav-h", css)

    def test_mobile_menu_toggle_is_named_and_points_at_the_menu(self):
        nav = header("", "home")
        self.assertRegex(nav, r'<input[^>]*id="nav-toggle"[^>]*aria-label="Menu"')
        self.assertRegex(nav, r'<input[^>]*aria-controls="primary-menu"')
        self.assertIn('<ul class="nav-links" id="primary-menu">', nav)

    def test_the_phone_menu_is_a_full_screen_sheet_over_a_still_page(self):
        # David, 2026-12-10, after Apple, Linear, Cursor and SpaceX: the sheet fills the screen
        # under the bar, the page behind cannot scroll, and the header drops its blur while open
        # (a backdrop-filter would make the header the sheet's containing block and trap it).
        css = theme.styles()
        phone = css[css.index("@media(max-width:639px){.wrap{padding-inline"):]
        self.assertIn(".nav-links{position:fixed;inset:var(--topbar) 0 0;", phone)
        self.assertIn("html:has(.nav-toggle:checked){overflow:hidden}", phone)
        self.assertIn(".site-header:has(.nav-toggle:checked){position:fixed;top:0;left:0;right:0}", phone)
        # No blur on a phone's bar at all: easing it out trapped the opening sheet in the bar.
        self.assertIn("header.site-header{background:var(--bg);backdrop-filter:none", phone)
        self.assertIn("overscroll-behavior:contain", phone)
        # iOS scrolls through overflow:hidden on the root, so reveal.js pins the body while open
        # and puts the page back where it was on close (David, 2026-12-10).
        js = (_JS / "reveal.js").read_text()
        self.assertIn('body.style.position = "fixed"', js)
        self.assertIn('window.scrollTo({ top: y, behavior: "instant" })', js)
        self.assertIn(".nav-links a[aria-current=page]{color:var(--accent)}", phone)


if __name__ == "__main__":
    unittest.main()
