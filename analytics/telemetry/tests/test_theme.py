"""The design-system CSS is pinned byte for byte while ``theme`` is restructured.

A pure refactor must keep these digests; a deliberate design change updates them in the same
commit, with the reason in the commit message. History: taken on main at 563a1f7 (after #189)
before the package split; re-pinned when the Tideline token tiers were added (every rendered
page within 3/255 per channel of the previous output), when the fonts changed (step 3), for the
accessibility pass (step 4), for shape, space and motion (step 5),
for the chart rebuild (step 6), and for
minified, bundled output (step 7), for the instrument layer
(step 8), and for the view-data toggle and the sand mobile header and its height token (step 8 review), and for NOAA
Alert Levels 3–5 with the badge label colours moved to the dashboard bundle (SCO-212), and for the status
glyph shared with the Home hero strip, paid for by moving dashboard-only tokens out of the site
bundle, and for the Reef sound panel (acoustic summary series colour and band bars, SCO-233;
dashboard bundle only, the site bundle is byte-identical), and for the stability-explorer
frame on the Technology page (``.sim-frame``), and for dropping the dashboard bundle once the
Analytics and Fleet pages moved to the console (2026-10-30): the pins are now the site bundle,
byte-identical to what the authored pages already shipped. Re-pinned 2026-11-13 for the
printed-parts carousel (one slide rule for every carousel; the two-column drawings grid, now unused, went),
and again the same day when the stability explorer stopped being an iframe (the ``.sim-frame`` rule went;
its stage ships its own ``assets/explorer/explorer.css``). Re-pinned 2026-11-13 for drawing every button as a
console key with the console's focus ring. Re-pinned 2026-12-03 for the colour-blind-safe status
colours (stale is a saturated amber, warning a darker red; ADR-0019). Re-pinned 2026-12-10 for the Science figure and About timeline fitting a phone (site audit S-30). Re-pinned 2026-12-10 for dropping the status glyph, the hero strip and the alert text classes once the site stopped showing buoy data (ADR-0020 §9). Re-pinned 2026-12-10 for naming the site's space steps 5 to 10 and its two shadows legacy-, freeing the console's names (S-01, S-02); undoing the rename gives the previous CSS byte for byte. Re-pinned 2026-12-10 for declaring every console token on the site's :root and pointing site names with the same value at them (ADR-0020 migration step 6). Re-pinned 2026-12-10 for the console's white ground, one theme, no ink card, and photographs' text on the shared image tokens (ADR-0020 §4). Re-pinned 2026-12-10 for setting every size from the console's and ADR-0020's type tokens (migration step 8). Re-pinned 2026-12-10 for laying the site out on the console's space scale and rhythm, with floating and flat cards per ADR-0020 §7 (migration step 9). Re-pinned 2026-12-10 for moving site motion onto the console's durations and --dur-arrive, with colour-only key hover (migration step 10). Re-pinned 2026-12-10 for the console's 640 and 1024 px breakpoints and its 52 px top bar (migration step 11). Re-pinned 2026-12-10 for sizing keys, targets and focus to the console's controls (migration step 12). Re-pinned 2026-12-10 for drawing the chat as the console's Fred panel and About's phases as console badges (migration step 13). Re-pinned 2026-12-10 for deleting every site-only token name once no rule read it; the site declares tokens.json's names only (migration step 16). Re-pinned 2026-12-10 for the console's link (accent, underline on hover), keeping the underline on links inside running text (David; migration step 14). Re-pinned 2026-12-10 for removing the Rev A schematic card and its grid rule (David). Re-pinned 2026-12-10 for the coral hero with left-set type on the wide column (David). Re-pinned 2026-12-10 for underlining a .textlink inside running text (CodeRabbit, PR #405). Re-pinned 2026-12-10 for declaring the doc gutter before the phone query, so phones get 16 px (ADR-0020 §6; CodeRabbit, PR #405). Re-pinned 2026-12-10 for stacking a spec list by its own width (a 28rem container query), so About's half-width institution spec stacks at 640 px (CodeRabbit, PR #405). Re-pinned 2026-12-10 for moving the About timeline's desktop grid ahead of its phone override, so phones get two tracks (CodeRabbit, PR #405). Re-pinned 2026-12-10 for scenes: the split and full scene layouts, the full scene sharing the hero's image-ground token re-points (ADR-0021 §2 and §3). Re-pinned 2026-12-10 for the motion kit: heading fill, wipe and steps on view timelines ending by cover 20%, tabular count-up figures (ADR-0021 §1). Re-pinned 2026-12-10 for the looping scene video and its pause key, 44 px on touch (ADR-0021 §1). Re-pinned 2026-12-10 for Home as scenes: the figures, signals and Hawaii countdown (ADR-0021, plan step 2). Re-pinned 2026-12-10 for removing the photo cards and the full-width carousel with Home's carousel (ADR-0021, plan step 2). Re-pinned 2026-12-10 for the Buoy page as scenes: the exploded schematic, the packet strip and the drawing grid, with the carousel removed (ADR-0021, plan step 3). Re-pinned 2026-12-10 for the richer Buoy page David asked for: the blueprint hero, the pinned exploded sequence, the overview, product windows and blueprint drawings (ADR-0021). Re-pinned 2026-12-10 for Buoy built on the real Test Assembly 10: the CAD-rendered hero and exploded layers, the packet inspector and the framed stability explorer (David). Re-pinned 2026-12-10 for the Buoy hero's flat ground, the packet pane's fixed height and the phone-width window. Re-pinned 2026-12-10 for the Buoy sequence's float halves and its phone layout. Re-pinned 2026-12-10 for the Buoy sequence's float halves and its phone layout. Re-pinned 2026-12-10 for the Buoy hero's header, the header fading on scroll and its smaller brand and menu button. Re-pinned 2026-12-10 for the Credits page replacing the credits over photographs. Re-pinned 2026-12-10 for a clear phone header over dark heroes. Re-pinned 2026-12-10 for the Buoy overview's day dial and spec sheet. Re-pinned 2026-12-10 for the Buoy overview's day dial and spec sheet, two dead rules removed. Re-pinned 2026-12-10 for the Science rebuild (plan step 4): DHW interactive, spectrogram bands, shared scene-top and plot; retired Science-only rules. Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science rebuild (plan step 4). Re-pinned 2026-12-10 for the Science taste pass (plan step 4). Re-pinned 2026-12-10 for the Science taste pass (plan step 4). Re-pinned 2026-12-10 for the Science taste pass (plan step 4). Re-pinned 2026-12-10 for About and Updates (plan step 5). Re-pinned 2026-12-10 for About and Updates (plan step 5). Re-pinned 2026-12-10 for About and Updates (plan step 5). Re-pinned 2026-12-10 for About and Updates (plan step 5). Re-pinned 2026-12-10 for the full-screen phone menu. Re-pinned 2026-12-10 for the full-screen phone menu. Re-pinned 2026-12-10 for Fred on phones. Re-pinned 2026-12-10 for Fred on phones. Re-pinned 2026-12-10: Fred moves into the phone header. Re-pinned 2026-12-10: the phone chat icon matches the burger. Re-pinned 2026-12-10: the phone chat icon matches the burger. Re-pinned 2026-12-10: no scroll effects on phones; one-piece menu fade. Re-pinned 2026-12-10: no scroll effects on phones; one-piece menu fade. Re-pinned 2026-12-10: the phone menu holds the page still. Re-pinned 2026-12-10: the phone menu holds the page still. Re-pinned 2026-12-10: the phone menu holds the page still. Home hero: eyebrow is the acronym, one scene-line, hero-expand retired (2026-12-11) Home day chart replaces signals and steps; dead .narrow/.divider/.flush retired (2026-12-11) Home day chart: marks at 00:00 drawn whole Home closing: count and console as one left-set section About: square discipline tags, roadmap as a strip chart, feature card retired About roadmap: current phase follows the calendar Science: styled disclosures, method links, left caption; bento grid retired. Re-pinned 2026-12-30 so the Buoy hero shows its whole render instead of a cover crop Re-pinned 2026-12-30 for the 2 px key lip (ADR-0019 addendum).
"""

import hashlib
import unittest

from telemetry.site import theme


def _digest(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


class ThemeOutputIsUnchanged(unittest.TestCase):
    def test_styles_without_fonts_matches_the_pinned_css(self):
        self.assertEqual(
            _digest(theme.styles()),
            "9617e6a7a6cc2678b7853f4683615ca84755198cf35bf3b9661c9e130e50c4a4",
        )

    def test_styles_with_fonts_at_the_site_root_matches_the_pinned_css(self):
        self.assertEqual(
            _digest(theme.styles(base="", fonts_present=True)),
            "1c6c3e6cbccba43f1e1b618eb14042785723cc3ae1c5866a0a9c47c45f97826d",
        )

    def test_styles_with_fonts_one_level_deep_matches_the_pinned_css(self):
        self.assertEqual(
            _digest(theme.styles(base="../", fonts_present=True)),
            "cb574ff12ec826615d0ca73d30d846771647fefd9961c54b4bf55db7c4968506",
        )

    def test_favicon_is_unchanged(self):
        self.assertEqual(
            _digest(theme.FAVICON),
            "b29b9ad23bffc540560e02f8d30f818df8b30a1184e6edf3e150da352d666d70",
        )

    def test_series_labels_are_unchanged(self):
        self.assertEqual(theme.SERIES, {
            "temp": "Daily mean temperature",
            "dhw": "Degree Heating Weeks",
            "turb": "Turbidity (relative)",
            "batt": "Battery minimum",
        })


if __name__ == "__main__":
    unittest.main()
