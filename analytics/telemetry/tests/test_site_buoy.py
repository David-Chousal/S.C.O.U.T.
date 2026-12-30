"""The Buoy page (ADR-0021 §6, revamp plan step 3): the real buoy, rendered; the packet, inspected."""

from __future__ import annotations

import importlib.util
import re
import struct
import sys
import unittest
from pathlib import Path

from telemetry.site import theme
from telemetry.site.context import SiteContext
from telemetry.site.pages import buoy

_REPO = Path(__file__).resolve().parents[3]
_STATIC = _REPO / "analytics" / "telemetry" / "site" / "static"
_CTX = SiteContext(base="../", fonts_present=False, img_dir=None, ribbon=None, banner=None)
CSS = theme.styles()


def _shore():
    """The shore codec and CI's reference reading (scripts/check_packet_contract.py)."""
    sys.path.insert(0, str(_REPO / "shore"))
    sys.path.insert(0, str(_REPO / "scripts"))
    try:
        from scout_shore import packet
        spec = importlib.util.spec_from_file_location(
            "check_packet_contract", _REPO / "scripts" / "check_packet_contract.py")
        contract = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(contract)
    finally:
        del sys.path[:2]
    return packet, contract.CANONICAL


class Packet(unittest.TestCase):
    def test_the_fields_add_up_to_the_shore_codec_in_order(self):
        """Each displayed group is one or more consecutive codec fields, so the inspector cannot
        drift from the packet the shore station decodes."""
        packet, _ = _shore()
        codes = (packet._BODY_FORMAT + packet._CRC_FORMAT).replace("<", "")
        sizes = [struct.calcsize("<" + code) for code in codes]
        self.assertEqual(sum(sizes), 46)
        for name, size, _, _ in buoy.PACKET_FIELDS:
            taken = 0
            while taken < size:
                taken += sizes.pop(0)
            with self.subTest(field=name):
                self.assertEqual(taken, size)
        self.assertEqual(sizes, [])

    def test_the_example_is_the_reference_packet_ci_checks(self):
        packet, reading = _shore()
        self.assertEqual(buoy.PACKET_EXAMPLE_HEX, packet.encode(reading).hex(" "))

    def test_the_decoded_values_match_the_shore_decoder(self):
        packet, reading = _shore()
        decoded = packet.decode(bytes.fromhex(buoy.PACKET_EXAMPLE_HEX))
        shown = {name: value for name, _, _, value in buoy.PACKET_FIELDS}
        self.assertEqual(shown["Version"], str(decoded.schema_version))
        self.assertEqual(shown["Buoy"], f"SCOUT-{decoded.buoy_id:02d}")
        self.assertEqual(shown["Time"], decoded.timestamp.strftime("%Y-%m-%d %H:%M"))
        self.assertEqual(shown["Record"], str(decoded.record_seq))
        self.assertEqual(shown["Temperature"], f"{decoded.temp_c:.2f} °C")
        self.assertEqual(shown["Turbidity"], str(decoded.turbidity_adc))
        self.assertEqual(shown["Battery"], f"{round(decoded.battery_v * 1000):,} mV")
        self.assertEqual(shown["Uptime"], f"{decoded.uptime_s:,} s")
        self.assertEqual(shown["Firmware"], decoded.fw_version.lstrip("v"))
        self.assertEqual(shown["Reef sound"], f"NDSI {decoded.ndsi_e4 / 10000:.4f}")
        meaning = {name: what for name, _, what, _ in buoy.PACKET_FIELDS}["Reef sound"]
        self.assertIn(f"{decoded.snap_count} snaps", meaning)
        self.assertIn(f"{decoded.clip_count} clipped samples", meaning)
        self.assertEqual(shown["Settings"], f"0x{decoded.settings_digest:04X}")
        crc = int.from_bytes(bytes.fromhex(buoy.PACKET_EXAMPLE_HEX)[-2:], "little")
        self.assertEqual(shown["CRC"], f"0x{crc:04X}")

    def test_it_says_it_is_not_a_reading_from_the_water(self):
        # ADR-0020 §9: the site shows no buoy data.
        self.assertIn("not a reading from the water", buoy.body(_CTX))

    def test_every_field_is_a_named_focusable_key_with_its_detail(self):
        html = buoy.body(_CTX)
        strip = re.search(r'<ol class="packet-strip".*?</ol>', html, re.S).group(0)
        self.assertEqual(strip.count('tabindex="0"'), len(buoy.PACKET_FIELDS))
        self.assertEqual(strip.count("data-detail="), len(buoy.PACKET_FIELDS))
        for name, _, _, _ in buoy.PACKET_FIELDS:
            self.assertIn(f'<span class="pk-label">{name}</span>', strip)

    def test_the_hex_dump_maps_every_byte_to_its_field(self):
        html = buoy.body(_CTX)
        self.assertEqual(len(re.findall(r'class="pk-byte(?: on)?" data-f="\d+"', html)), 46)

    def test_the_fields_are_also_a_table_for_touch(self):
        # A 1-byte field is a few pixels wide on a phone: the table is the equivalent control.
        html = buoy.body(_CTX)
        table = re.search(r'<summary[^>]*>All 15 fields</summary><dl class="spec">.*?</dl>', html, re.S)
        self.assertIsNotNone(table)
        self.assertEqual(table.group(0).count("<dt>"), len(buoy.PACKET_FIELDS))

    def test_the_script_is_loaded_and_selects_on_pointer_focus_and_keys(self):
        self.assertIn('assets/js/packet.js"', buoy.body(_CTX))
        js = (_STATIC / "js" / "packet.js").read_text()
        for event in ('"pointerenter"', '"focus"', '"click"', '"ArrowRight"', '"ArrowLeft"'):
            self.assertIn(event, js)

    def test_the_detail_pane_holds_one_height_whatever_field_is_selected(self):
        # David, 2026-12-10: the window grew and shrank as fields were selected. The script
        # measures every field's detail and holds the pane at the tallest.
        js = (_STATIC / "js" / "packet.js").read_text()
        self.assertIn("detail.style.minHeight", js)
        self.assertIn("ResizeObserver", js)
        self.assertIn(".pk-probe{position:absolute;visibility:hidden", CSS)

    def test_every_width_class_has_a_rule(self):
        for size in {s for _, s, _, _ in buoy.PACKET_FIELDS} - {1}:
            with self.subTest(bytes=size):
                self.assertIn(f".pk-b{size}{{flex:{size}}}", CSS)


class Renders(unittest.TestCase):
    def test_the_hero_shows_the_rendered_buoy_with_no_caption(self):
        # David, 2026-12-10: no credit line on the hero, and no note under the exploded view
        # (the render README and the decision log keep where the images come from).
        html = buoy.body(_CTX)
        self.assertIn('class="buoy-render" src="../assets/img/buoy/ta10-hero.webp"', html)
        self.assertNotIn("buoy-hero-credit", html)
        self.assertNotIn("the pod's line is shortened", html)
        for name in ("ta10-hero.webp", "ta10-hero-1000.webp"):
            self.assertTrue((_STATIC / "img" / "buoy" / name).exists(), name)

    def test_every_exploded_layer_exists_at_both_widths(self):
        for key in buoy.LAYERS:
            for suffix in ("", "-550"):
                with self.subTest(layer=key, width=suffix or "1100"):
                    self.assertTrue((_STATIC / "img" / "buoy" / f"ta10-layer-{key}{suffix}.webp")
                                    .exists())

    def test_the_stack_and_cap_are_painted_inside_the_float(self):
        # David, 2026-12-10: the stack looked as if it hid behind the float. It is drawn between
        # the float's back and front halves, so it rises out of the opening.
        html = buoy.body(_CTX)
        at = [html.index(f"ex-layer ex-{key}") for key in
              ("pod", "float-back", "stack", "cap", "float-front")]
        self.assertEqual(at, sorted(at))
        shots = (_REPO / "scripts" / "buoy-renders" / "shots.json").read_text()
        for half in ("back", "front"):
            self.assertIn(f'"layer-float-{half}"', shots)

    def test_a_phone_shows_one_line_at_a_time_under_a_one_column_stage(self):
        narrow = re.search(r"@container explode \(max-width:48rem\)\{(.*?)\}\}", CSS, re.S)
        self.assertIsNotNone(narrow)
        self.assertIn("grid-template-columns:minmax(0,1fr)", narrow.group(1))
        self.assertIn(".ex-step{grid-area:1/1}", CSS)
        for name in ("ex-line-first", "ex-line", "ex-line-last"):
            self.assertIn(f"@keyframes {name}{{", CSS)

    def test_the_stage_is_only_pinned_where_it_animates(self):
        supports = CSS[CSS.index("@supports (animation-timeline:view())"):]
        self.assertNotRegex(CSS.split("@supports (animation-timeline:view())")[0],
                            r"\.explode-scroll\{[^}]*height:")
        self.assertIn(".explode-scroll{height:260vh}", supports)

    def test_every_moving_part_has_its_keyframes(self):
        for key in ("cap", "stack", "pod"):     # the float is the fixed reference
            with self.subTest(part=key):
                self.assertIn(f"@keyframes ex-{key}{{", CSS)

    def test_each_part_and_its_line_share_one_step_of_the_scroll(self):
        for i, _ in enumerate(buoy._PARTS, start=1):
            with self.subTest(step=i):
                self.assertRegex(CSS, rf"\.ex-step:nth-child\({i}\)\{{animation-range:")

    def test_the_steps_name_the_real_parts(self):
        steps = re.search(r'<ol class="ex-steps">.*?</ol>', buoy.body(_CTX), re.S).group(0)
        for _, name, _ in buoy._PARTS:
            self.assertIn(f"<b>{name}</b>", steps)


class Hero(unittest.TestCase):
    def test_a_narrow_hero_moves_the_render_off_the_text(self):
        # The narrow rules must beat the base ones whatever their order: at equal specificity an
        # earlier pass lost and drew the buoy through the title on a phone.
        narrow = re.search(r"@container buoy-hero \(max-width:40rem\)\{(.*?)\}\}", CSS, re.S)
        self.assertIsNotNone(narrow)
        self.assertIn(".buoy-hero .buoy-render{", narrow.group(1))

    def test_the_render_is_never_cropped(self):
        # .scene-full .scene-media img fills its box with object-fit:cover, which cut off the
        # lifting loops and the keel; this rule has to out-rank it.
        self.assertIn(".buoy-hero .scene-media .buoy-render{width:auto;height:auto;object-fit:contain}",
                      CSS)

    def test_the_hero_is_one_flat_ground(self):
        # David found the tinted gradient and the glow behind the render tacky (2026-12-10).
        rules = "".join(re.findall(r"\.buoy-hero[^{]*\{[^}]*\}", CSS))
        self.assertIn(".buoy-hero{align-items:center;background:var(--scrim-image)}", CSS)
        self.assertIn(".scene-top{margin-top:calc(var(--topbar) * -1);padding-top:var(--topbar)}", CSS)
        self.assertNotIn("gradient", rules)


    def test_the_header_floats_clear_over_the_dark_hero_as_on_home(self):
        html = buoy.body(_CTX)
        self.assertIn('<span class="hero-sentinel" aria-hidden="true"></span>', html)
        self.assertIn("html.at-top body:has(.hero-sentinel) .site-header:not(:has(.nav-toggle:checked))"
                      "{background:transparent", CSS)
        self.assertNotIn(".page-home .site-header", CSS)


class Header(unittest.TestCase):
    def test_the_header_fades_away_scrolling_down_and_back_scrolling_up(self):
        js = (_STATIC / "js" / "reveal.js").read_text()
        self.assertIn('root.classList.toggle("nav-away", step > 0', js)
        self.assertIn("{ passive: true }", js)
        self.assertIn("html.nav-away .site-header:not(:focus-within){opacity:0", CSS)


class Stability(unittest.TestCase):
    """The explorer reads in one order (David, 2026-12-10, "a jumbled mess" on a phone)."""

    SKELETON = (_STATIC / "explorer" / "explorer.js").read_text()

    def test_the_tilt_sits_right_under_the_model_and_before_the_readout(self):
        order = [self.SKELETON.index(s) for s in
                 ('class="xp-stage"', 'class="xp-stagebar"', 'class="xp-tilt-row"',
                  'class="xp-right"', 'class="xp-curve"')]
        self.assertEqual(order, sorted(order))

    def test_no_control_is_drawn_over_the_model(self):
        stage = re.search(r'class="xp-stage".*?class="xp-stagebar"', self.SKELETON, re.S).group(0)
        self.assertNotIn("<button", stage)

    def test_the_layout_follows_the_explorers_own_width(self):
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertIn("container:xp/inline-size", css)
        self.assertIn("@container xp (min-width:52rem)", css)
        self.assertNotIn("@media (min-width:900px)", css)

    def test_the_readout_has_no_date_line_or_verdict(self):
        # David, 2026-12-10: the date line and the "Stays upright" box are gone.
        for gone in ("xp-when", "xp-verdict", "verdictOf"):
            with self.subTest(gone=gone):
                self.assertNotIn(gone, self.SKELETON)
                self.assertNotIn(gone, (_STATIC / "explorer" / "explorer-ui.js").read_text())

    def test_test_assembly_10_carries_the_parts_the_exploded_view_shows(self):
        # David, 2026-12-10: the explorer's TA10 was the float alone. Its model now has the cap,
        # the electronics stack and the sensor pod as well (buoy-viewer convert_models.FITTED).
        import json
        model = json.loads((_STATIC / "explorer" / "models" / "ta10.json").read_text())
        self.assertEqual([p["name"] for p in model["parts"]],
                         ["Float", "Cap (SMA bulkhead)", "Electronics stack (Option C)",
                          "Sensor pod (Ribbed v9)"])

    def test_the_stage_has_the_sites_corner(self):
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertIn("border-radius:var(--radius-md,6px)", css)
        self.assertNotIn("border-radius:2px", css)

    def test_the_parts_wear_the_renders_materials(self):
        # David, 2026-12-10: the buoy was green here and grey everywhere else. The stage uses the
        # renders' colours, so it cannot drift from them.
        stage = (_STATIC / "explorer" / "stage3d.js").read_text()
        render = (_REPO / "scripts" / "buoy-renders" / "render.html").read_text()
        for colour in ("0x3c4148", "0x9aa1a9", "0x2e6f6a", "0xd9822b"):
            with self.subTest(colour=colour):
                self.assertIn(colour, render)
                self.assertIn(colour, stage)
        self.assertNotIn("PALETTE", stage)

    def test_the_scene_is_a_sky_over_a_sea_not_a_flat_plane(self):
        stage = (_STATIC / "explorer" / "stage3d.js").read_text()
        for part in ("function skyDome", "function rippleTexture", "new THREE.Fog(",
                     "ACESFilmicToneMapping", "PMREMGenerator"):
            with self.subTest(part=part):
                self.assertIn(part, stage)

    def test_the_readout_is_one_card_with_a_live_footer_and_no_modelling_note(self):
        # David, 2026-12-10: "How this design was modelled" goes; the space holds the live
        # readout at this tilt, as the footer of one readout card.
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertNotIn("How this design was modelled", self.SKELETON)
        self.assertNotIn("xp-how", css)
        order = [self.SKELETON.index(s) for s in ('class="xp-right"', 'class="xp-sheet"', 'class="xp-live"')]
        self.assertEqual(order, sorted(order))
        ui = (_STATIC / "explorer" / "explorer-ui.js").read_text()
        for cls, field in (("xp-live-deg", "liveDeg"), ("xp-live-gz", "liveGz"), ("xp-live-m", "liveM")):
            self.assertIn(cls, self.SKELETON)
            self.assertIn(f"ui.{field}.textContent", ui)

    def test_the_card_shows_how_the_hull_sits_and_has_no_blank_block(self):
        # David, 2026-12-10: fill the gap above the live footer with taste. A waterline gauge, and
        # the numbers sharing any spare height beside the model.
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertIn('class="xp-water-bar"', self.SKELETON)
        self.assertIn("function waterline(r)", (_STATIC / "explorer" / "explorer-ui.js").read_text())
        # The split is set as an exact width: animating flex-grow left stale splits between designs.
        ui = (_STATIC / "explorer" / "explorer-ui.js").read_text()
        self.assertIn("ui.waterAbove.style.width", ui)
        self.assertNotIn("flexGrow", ui)
        self.assertNotIn("transition:flex-grow", css)
        self.assertIn("@container xp (min-width:52rem){.xp-stats{grid-auto-rows:1fr;flex:1 0 auto}}", css)

    def test_a_control_shows_only_where_it_does_something(self):
        # David, 2026-12-10: no payload slider where the mass is fixed, no ballast switch where there
        # is no stem, and no white space either way: the card's sheet takes up the height.
        ui = (_STATIC / "explorer" / "explorer-ui.js").read_text()
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertIn("ui.payload.hidden = !h || !!h.fixed", ui)
        self.assertIn("ui.ballast.hidden = !h || !!h.kind", ui)
        self.assertIn(".xp-controls:not(:has(.xp-ctl:not([hidden]))){display:none}", css)
        self.assertIn("flex:1 0 auto}", css[css.index(".xp-sheet{"):css.index(".xp-sheet{") + 200])
        self.assertIn("white-space:nowrap", css[css.index(".xp-name{"):css.index(".xp-name{") + 200])

    def test_every_slider_shares_the_tilt_sliders_style(self):
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertIn(".xp input[type=range]{-webkit-appearance:none", css)
        self.assertNotRegex(css, r"input\[type=range\]\{[^}]*accent-color")

    def test_the_view_stretches_so_no_white_space_opens_under_the_tilt(self):
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertIn(".xp-view{display:flex;flex-direction:column;gap:.75rem}", css)
        self.assertIn(".xp-view>.xp-stage{flex:1 0 auto}", css)

    def test_on_a_phone_the_live_readout_comes_right_after_the_tilt(self):
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertIn(".xp-view{order:0}.xp-right{display:contents}.xp-live{order:1}.xp-sheet{order:2}", css)

    def test_one_sun_lights_the_scene_and_casts_the_shadow(self):
        stage = (_STATIC / "explorer" / "stage3d.js").read_text()
        self.assertEqual(stage.count("new THREE.DirectionalLight("), 1)
        self.assertNotIn("studioEnv", stage)
        self.assertIn("key.castShadow = true", stage)

    def test_a_reef_lies_under_the_buoy_and_the_page_says_it_is_drawn_closer(self):
        stage = (_STATIC / "explorer" / "stage3d.js").read_text()
        for part in ("function buildReef", "function staghorn", "function brain", "function table",
                     "function fingers", "function fan", "function tubes", "causticTexture"):
            with self.subTest(part=part):
                self.assertIn(part, stage)
        self.assertIn("The reef is drawn much closer than the 2 to 8 m", self.SKELETON)

    def test_there_is_no_full_screen_page(self):
        # David, 2026-12-10: the "Open full screen" page is gone, with its link.
        self.assertFalse((_STATIC / "explorer" / "index.html").exists())
        self.assertNotIn("Open full screen", buoy.body(_CTX))
        self.assertNotIn("index.html", (Path(buoy.__file__).parents[1] / "design_explorer.py").read_text())

    def test_let_go_is_a_flat_outlined_key_beside_a_custom_track(self):
        css = (_STATIC / "explorer" / "explorer.css").read_text()
        self.assertIn('class="xp-go">Let go</button>', self.SKELETON)
        self.assertNotIn("xp-btn", css)
        self.assertIn(".xp input[type=range]::-webkit-slider-thumb{", css)
        self.assertIn("ui.tilt.style.setProperty('--p'", (_STATIC / "explorer" / "explorer-ui.js").read_text())

    def test_a_phone_width_window_tightens_its_padding(self):
        self.assertIn("@container window (max-width:36rem){", CSS)


class Overview(unittest.TestCase):
    """David, 2026-12-10: the overview read as a lone table. It now pairs the line with a dial of
    one day on the buoy and sets the specs as a grouped sheet."""

    def test_the_dial_draws_the_facts_wake_and_send_times(self):
        transmit = dict((label, value) for label, value, _, _ in buoy.SPEC)["Transmit"]
        for m in buoy.SEND_AT_MIN:
            self.assertIn(f"{m // 60:02d}:{m % 60:02d}", transmit)
        dial = re.search(r'<figure class="day-dial.*?</figure>', buoy.body(_CTX), re.S).group(0)
        wakes = re.search(r"<g data-wakes>(.*?)</g>", dial).group(1)
        self.assertEqual(wakes.count("<circle"), 1440 // buoy.WAKE_EVERY_MIN)
        self.assertEqual(f'data-sends="{list(buoy.SEND_AT_MIN)}"' in dial, True)
        self.assertIn(">48</text>", dial)
        self.assertIn('aria-hidden="true"', dial)
        self.assertIn("<figcaption", dial)

    def test_the_dial_keeps_time_and_sweeps_once_but_not_under_reduced_motion(self):
        html = buoy.body(_CTX)
        self.assertIn('assets/js/dial.js"', html)
        self.assertIn("data-now-arc", html)   # the day so far, drawn in on the outer ring
        # Each send is its own group on the outer ring, landed by dial.js as the sweep reaches it
        # (David, 2026-12-10: arriving all at once after the sweep looked clunky).
        for m in buoy.SEND_AT_MIN:
            self.assertIn(f'data-send="{m}"', html)
        js = (_STATIC / "js" / "dial.js").read_text()
        for part in ("getUTCHours", "next send", "prefers-reduced-motion: reduce", "IntersectionObserver"):
            with self.subTest(part=part):
                self.assertIn(part, js)

    def test_every_spec_sits_in_exactly_one_group(self):
        used = [label for _, labels in buoy._SPEC_GROUPS for label in labels]
        self.assertEqual(sorted(used), sorted(label for label, _, _, _ in buoy.SPEC))
        self.assertEqual(buoy.body(_CTX).count('class="spec-group'), len(buoy._SPEC_GROUPS))


class Page(unittest.TestCase):
    def test_no_carousel_remains(self):
        self.assertNotIn("data-carousel", buoy.body(_CTX))
        self.assertFalse((_STATIC / "js" / "carousel.js").exists())

    def test_the_stale_once_a_day_line_is_gone(self):
        # The old operating-cycle table said "1 packet / day" against facts.md's three slots.
        self.assertNotIn("1 packet / day", buoy.body(_CTX))


if __name__ == "__main__":
    unittest.main()
