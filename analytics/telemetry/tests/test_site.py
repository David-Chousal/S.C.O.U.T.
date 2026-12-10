"""The static site build: self-contained, and showing no buoy data (ADR-0020 §9)."""

import re
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

from telemetry import analyze
from telemetry.model import TelemetryRecord
from telemetry.site import theme
from telemetry.site.layout import CHAT_ENDPOINT, CONSOLE_URL
from telemetry.site import build_site

_T0 = datetime(2027, 3, 1, tzinfo=timezone.utc)


def _records(days=10, temp=30.0):
    out = []
    seq = 0
    for d in range(days):
        for s in range(48):
            seq += 1
            out.append(TelemetryRecord(
                timestamp=_T0 + timedelta(days=d, minutes=30 * s),
                buoy_id="SCOUT-01", record_seq=seq, temp_c=temp, turbidity_adc=520,
                turbidity_v=None, turbidity_fau=None, battery_v=3.3, uptime_s=seq * 1800,
                audio_file="", flags=frozenset(),
            ))
    return out


class SelfContainedTest(unittest.TestCase):
    def test_loads_nothing_cross_origin(self):
        """No page loads a cross-origin resource: no CDN, no remote fonts/images/scripts, no
        external stylesheet. Every *loaded* resource — ``src=``, ``<link href>``, CSS ``url()`` —
        is same-origin/relative. External *hyperlinks* (``<a href>``, e.g. the header GitHub
        icon) are user navigations, not loaded resources, and are allowed: the only external URLs
        in the document must all sit inside anchor tags."""
        with tempfile.TemporaryDirectory() as tmp:
            build_site(analyze(_records(), mmm=28.0), Path(tmp))
            pages = {str(f.relative_to(tmp)): f.read_text() for f in Path(tmp).rglob("*.html")
                     if f.parent.name not in ("analytics", "fleet")}  # forwards: tested below
        for name, html in pages.items():
            with self.subTest(page=name):
                self._assert_self_contained(html)

    def _assert_self_contained(self, html):
        self.assertTrue(html.lstrip().startswith("<!doctype html>"))

        def is_external(url: str) -> bool:
            return url.startswith(("http://", "https://", "//"))

        # No known CDN / third-party hosts, and no remote stylesheet import, anywhere.
        for needle in ("//unpkg", "lottie.host", "cdn.", "@import"):
            self.assertNotIn(needle, html, f"page must not reference {needle!r}")

        # Every resource-loading context must be same-origin.
        for src in re.findall(r'\bsrc="([^"]*)"', html):
            self.assertFalse(is_external(src), f"src must be same-origin, got {src!r}")
        for href in re.findall(r'<link\b[^>]*\bhref="([^"]*)"', html):
            self.assertFalse(is_external(href), f"<link> href must be same-origin, got {href!r}")
        for url in re.findall(r'url\(\s*["\']?([^"\')]+)', html):
            self.assertFalse(is_external(url), f"CSS url() must be same-origin, got {url!r}")

        # Any external URL that does appear must be a hyperlink, never a loaded resource — with
        # one sanctioned exception: the chat proxy endpoint (the widget POSTs to it from chat.js).
        anchor_hrefs = set(re.findall(r'<a\b[^>]*\bhref="([^"]*)"', html))
        allowed = anchor_hrefs | {CHAT_ENDPOINT}
        # XML namespace names (inline SVG's xmlns) are identifiers, never fetched. The URL match
        # stops at "(", so a DOI with parentheses is checked as a prefix of its anchor's href.
        for url in re.findall(r'(?:https?:)?//[^\s"\'<>()]+', html):
            if url.startswith("http://www.w3.org/"):
                continue
            self.assertTrue(any(a.startswith(url) for a in allowed),
                            f"external URL {url!r} must be a hyperlink or the chat endpoint, "
                            "not a loaded resource")

    def test_layout_margin_invariants(self):
        """Guard the layout-margin rules whose absence caused visible bugs (folded into this one
        check so CI stays a single test): content figures (the drawings, hero) are ``<figure>``
        elements carrying the UA default ``margin:1em 40px`` — it must be reset, and the reset
        must stay scoped to ``main`` so it never touches the header/footer; and the
        carousel-track gap is pinned to the value we set."""
        css = re.sub(r"\s+", " ", theme.styles())          # keep single spaces: `main figure`
        tight = css.replace(" ", "")

        # 1. content-figure UA margin is reset, scoped to main.
        self.assertRegex(
            css, r"main figure\s*\{\s*margin:\s*0\s*\}",
            "content figures need `main figure{margin:0}` (else they inherit margin:1em 40px "
            "and mis-align)")
        # 2. …and never as a global `figure{...margin...}` that would reach header/footer.
        for selector, decls in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
            if "margin" in decls:
                self.assertNotIn(
                    "figure", {s.strip() for s in selector.split(",")},
                    "the figure margin reset must stay scoped to `main figure`, never a global "
                    "`figure{}` rule")
        # 3. the carousel track gap (the Buoy page's printed parts): 12 px, the console's --space-3.
        self.assertRegex(
            tight, r"\.carousel-track\{[^{}]*gap:var\(--space-3\)",
            ".carousel-track gap must stay 12px (--space-3)")


class NoBuoyDataOnTheSiteTests(unittest.TestCase):
    """ADR-0020 §9: the public site shows no buoy data and no buoy status, real or simulated.
    Home used to show four sample tiles and "Sample data, simulated until the buoy is deployed"
    while the console, one click away, said the buoy was silent (site audit S-35). Whatever the
    publish passes in, Home now only points to the console."""

    def _home(self, banner):
        report = analyze(_records(days=10), mmm=28.0)
        with tempfile.TemporaryDirectory() as tmp:
            build_site(report, Path(tmp), banner=banner)
            return (Path(tmp) / "index.html").read_text()

    def test_home_shows_no_buoy_values_or_status_with_real_or_sample_data(self):
        for banner in (None, "Sample data: simulated telemetry for demonstration."):
            with self.subTest(banner=banner):
                home = self._home(banner)
                for absent in ("simulated until the buoy is deployed", "Latest publish.",
                               'class="stat', "°C", "hero-strip", 'class="status'):
                    self.assertNotIn(absent, home)

    def test_home_points_to_the_console_for_the_data(self):
        self.assertIn(f'href="{CONSOLE_URL}"', self._home(None))


class ConsoleHandoverTests(unittest.TestCase):
    """The data moved to the team console on 2026-10-30: the site links there instead of
    publishing its own Analytics and Fleet pages, and their old addresses forward."""

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.out = Path(self._tmp.name)
        build_site(analyze(_records(days=3), mmm=28.0), self.out)

    def tearDown(self):
        self._tmp.cleanup()

    def test_the_nav_links_the_console_and_no_analytics_page(self):
        home = (self.out / "index.html").read_text()
        self.assertIn(f'href="{CONSOLE_URL}"', home)
        self.assertNotIn('href="analytics/"', home)

    def test_every_console_link_is_drawn_as_a_console_key(self):
        """The hand-off to the console looks like the console: each link to it is a key."""
        pages = [p for p in self.out.rglob("index.html")
                 if f'url={CONSOLE_URL}' not in p.read_text()]
        for page in pages:
            # The footer's link lists stay plain text; the header and page body are the seam.
            body = page.read_text().split("<footer", 1)[0]
            for anchor in re.findall(rf'<a [^>]*href="{re.escape(CONSOLE_URL)}"[^>]*>', body):
                self.assertRegex(anchor, r'class="[^"]*\b(btn|nav-ext)\b', str(page))

    def test_old_data_addresses_forward_to_the_matching_console_page(self):
        """ADR-0020 §10: Pages cannot send a 301, so a script carries the query (and so the
        buoy) to the matching console page, with the meta refresh as the no-script fallback."""
        for old, target in (("analytics", "/dashboard/"), ("fleet", "/fleet/")):
            with self.subTest(old=old):
                page = (self.out / old / "index.html").read_text()
                self.assertIn(f'url={CONSOLE_URL}{target}"', page)
                self.assertIn(f'<link rel="canonical" href="{CONSOLE_URL}{target}">', page)
                self.assertIn('<meta name="robots" content="noindex">', page)
                self.assertIn(f'location.replace("{CONSOLE_URL}{target}"+location.search+location.hash)',
                              page)


    def test_the_technology_page_moved_to_buoy(self):
        """ADR-0021 §6: the page is Buoy at /buoy/; the old address forwards there, same-origin,
        keeping the hash, and the nav names Buoy."""
        page = (self.out / "technology" / "index.html").read_text()
        self.assertIn('location.replace("../buoy/"+location.search+location.hash)', page)
        self.assertIn('url=../buoy/"', page)
        self.assertIn('<meta name="robots" content="noindex">', page)
        self.assertTrue((self.out / "buoy" / "index.html").exists())
        home = (self.out / "index.html").read_text()
        self.assertIn('href="buoy/"', home)
        self.assertNotIn('href="technology/"', home)
        self.assertNotIn(">Technology<", home)


if __name__ == "__main__":
    unittest.main()
