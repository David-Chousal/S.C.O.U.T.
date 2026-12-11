"""About and Updates (revamp plan step 5, ADR-0021 §4): four scenes and a phase timeline; a
calm list of milestones, newest first, at most 60 words and one a week, three of them on Home."""

from __future__ import annotations

import re
import unittest
from datetime import date
from pathlib import Path

from telemetry.site import imagery, layout
from telemetry.site.context import SiteContext
from telemetry.site.pages import about, home, updates

_STATIC = Path(__file__).resolve().parents[1] / "site" / "static"
_REPO = Path(__file__).resolve().parents[3]
_CTX = SiteContext(base="../", fonts_present=False, img_dir=None, ribbon=None, banner=None)


class Entries(unittest.TestCase):
    def test_each_entry_is_at_most_sixty_words(self):
        for u in updates.ENTRIES:
            with self.subTest(u.title):
                self.assertLessEqual(len(u.text.split()), updates.ENTRY_WORDS)

    def test_newest_first_and_at_most_one_a_week(self):
        days = [u.day for u in updates.ENTRIES]
        self.assertEqual(days, sorted(days, reverse=True))
        weeks = [d.isocalendar()[:2] for d in days]
        self.assertEqual(len(weeks), len(set(weeks)))

    def test_every_image_is_committed_with_its_modern_formats(self):
        for u in updates.ENTRIES:
            for ext in ("jpg", "avif", "webp"):
                with self.subTest(u.image, ext=ext):
                    self.assertTrue((_STATIC / "img" / u.image.replace(".jpg", f".{ext}")).is_file())

    def test_every_entry_names_where_its_fact_is_recorded(self):
        for u in updates.ENTRIES:
            self.assertTrue(u.source.strip(), u.title)

    def test_no_buoy_status_or_readings(self):
        # ADR-0020 §9: the site never reports a buoy's state or a reading.
        text = " ".join(u.text for u in updates.ENTRIES).lower()
        for word in ("online", "offline", "°c", "battery at", "last seen"):
            self.assertNotIn(word, text)


class Pages(unittest.TestCase):
    def test_updates_is_in_the_header(self):
        self.assertIn(("updates/", "Updates", True, True), layout._NAV)

    def test_the_page_anchors_every_entry(self):
        html = updates.body(_CTX)
        for u in updates.ENTRIES:
            self.assertIn(f'id="{u.day.isoformat()}"', html)

    def test_home_shows_the_three_newest_as_links_to_their_entries(self):
        html = home.body(SiteContext(base="", fonts_present=False, img_dir=None, ribbon=None,
                                     banner=None))
        links = re.findall(r'<a class="tile reveal" href="updates/#([\d-]+)"', html)
        self.assertEqual(links, [u.day.isoformat() for u in updates.ENTRIES[:3]])

    def test_the_stock_photographs_are_credited(self):
        where = [w for w, *_ in imagery.credited(_STATIC / "img")]
        for w in ("About, the opening photograph", "Updates and Home, the radio test",
                  "Updates, the project's start"):
            self.assertIn(w, where)


class About(unittest.TestCase):
    def test_all_three_advisors_are_named(self):
        # Decision log 2026-10-09: Shoba Krishnan is the ECEN advisor (replacing Hoeseok Yang).
        html = about.body(_CTX)
        for name in ("Jes Kuczenski", "Shoba Krishnan", "Navid Shaghaghi"):
            self.assertIn(name, html)
        self.assertNotIn("Hoeseok", html)

    def test_one_phase_is_in_progress_and_hawaii_is_phase_six(self):
        self.assertEqual(about.PHASES[-1][2], about.HAWAII_START)

    def test_the_current_phase_is_the_latest_started_and_the_ones_before_are_done(self):
        # David, 2026-12-11: on 11 December Phase 2's window has closed and Phase 3's has opened.
        states = about.phase_states(date(2026, 12, 11))
        self.assertEqual([states[n] for n in range(7)],
                         ["done", "done", "done", "now", "planned", "planned", "planned"])
        self.assertEqual(about.current_phase(date(2026, 12, 11))[0], 3)

    def test_a_gap_between_windows_keeps_the_last_phase_current(self):
        self.assertEqual(about.current_phase(date(2027, 1, 16))[0], 3)

    def test_before_and_after_the_project_nothing_is_in_progress(self):
        self.assertIsNone(about.current_phase(date(2026, 8, 1)))
        self.assertEqual(set(about.phase_states(date(2026, 8, 1)).values()), {"planned"})
        self.assertIsNone(about.current_phase(date(2027, 6, 1)))
        self.assertEqual(set(about.phase_states(date(2027, 6, 1)).values()), {"done"})

    def test_the_phase_windows_match_the_team_timeline(self):
        timeline = (_REPO / "docs" / "planning" / "team-timeline.md").read_text()
        for n, _, start, end in about.PHASES:
            window = f"{start:%b} {start.day}"
            with self.subTest(phase=n):
                self.assertIn(window, timeline)

    def test_today_is_marked_only_inside_the_project(self):
        inside = about.timeline(date(2026, 12, 10))
        self.assertIn('class="rm-today"', inside)
        self.assertIn("Today, 10 December 2026", inside)
        outside = about.timeline(date(2027, 7, 1))
        self.assertNotIn("rm-today", outside)
        self.assertNotIn("Today,", outside)

    def test_the_roadmap_is_a_strip_chart_with_its_state_in_words(self):
        # David, 2026-12-11: the first drawing "looks really really bad". It is now Home's strip
        # chart: a row per phase, the state written out, not only coloured.
        html = about.timeline(date(2026, 12, 11))
        self.assertEqual(html.count('<li class="chart-row'), 7)
        self.assertEqual(html.count('class="chart-row is-now"'), 1)
        self.assertIn("02 · Oct 22 – Dec 6 · done", html)
        self.assertIn("03 · Nov 30 – Jan 15 · now", html)
        self.assertIn("06 · Mar 22 – May 28 · planned", html)
        self.assertNotIn("<text", html)



class HomeHero(unittest.TestCase):
    """David, 2026-12-11: the hero takes the scenes' three beats, the name, the title and one
    plain line saying what it is, instead of two caps labels (one wrapping on a phone)."""

    def setUp(self):
        html = home.body(_CTX)
        self.hero = html[:html.index("</section>")]

    def test_eyebrow_title_and_one_line(self):
        self.assertIn('<p class="eyebrow">Santa Clara Oceanic Utilities Transmitter</p>', self.hero)
        self.assertIn('<h1 class="hero-title">S.C.O.U.T.</h1>', self.hero)
        self.assertEqual(self.hero.count('class="scene-line"'), 1)
        self.assertNotIn("hero-expand", self.hero)

    def test_the_line_stays_on_the_dark_water(self):
        # Wider and it runs onto the coral at 1024 px, past where the scrim was measured.
        from telemetry.site import theme
        self.assertIn(".hero .scene-line{max-width:38ch}", theme.styles())
        self.assertNotIn(".hero-expand", theme.styles())



class DayOnTheBuoy(unittest.TestCase):
    """David, 2026-12-11: Home's signal icons and four steps became one 24-hour chart of what the
    buoy does and when. Every mark is a scheduled event from facts.md, never a reading."""

    def setUp(self):
        html = home.body(_CTX)
        self.day = html[html.index('id="how"'):]
        self.day = self.day[:self.day.index("</section>")]

    def _marks(self, cls):
        group = re.search(rf'<g class="{cls}"[^>]*>(.*?)</g>', self.day).group(1)
        return re.findall(r'x1="([\d.]+)"', group)

    def test_a_wake_every_thirty_minutes(self):
        self.assertEqual(len(self._marks("day-wake")), 48)

    def test_clips_at_midnight_eight_and_sixteen_and_a_send_ten_minutes_after_each(self):
        hour = 1000 / 24
        self.assertEqual([round(float(x) / hour, 2) for x in self._marks("day-clip")], [0, 8, 16])
        self.assertEqual([round(float(x) / hour * 60) for x in self._marks("day-send")],
                         [10, 490, 970])

    def test_the_icons_and_steps_are_gone(self):
        self.assertNotIn("card-glyph", self.day)
        self.assertNotIn('class="steps', self.day)
        self.assertNotIn('id="senses"', home.body(_CTX))



class HomeRestPass(unittest.TestCase):
    """David, 2026-12-11, taste pass on the rest of Home."""

    def setUp(self):
        self.html = home.body(_CTX)

    def test_the_figures_do_not_repeat_the_day_chart(self):
        figures = self.html[self.html.index('id="figures"'):]
        figures = figures[:figures.index("</section>")]
        self.assertNotIn("Per reading sent to shore", figures)
        self.assertNotIn("Transmissions a day", figures)
        self.assertIn("Lithium D cells, no solar panel", figures)

    def test_only_the_hero_says_see_the_buoy(self):
        self.assertEqual(self.html.count("See the buoy"), 1)
        self.assertIn('href="buoy/#packet"', self.html)

    def test_the_count_and_the_console_close_the_page_as_one_section(self):
        close = self.html[self.html.index('id="hawaii"'):]
        self.assertIn('id="live"', close[:close.index("</section>")])
        self.assertNotIn("countdown center", self.html)


if __name__ == "__main__":
    unittest.main()
