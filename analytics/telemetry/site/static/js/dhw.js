/* Degree heating weeks on the Science page ([data-dhw]), on NOAA Coral Reef Watch's method.
 *
 * Two sliders, how far above the reef's warmest normal month and for how many weeks, set the
 * degree heating weeks and the alert level, and move a marker along the tier strip. The rules are
 * the page builder's (pages/science.py: degree_heating_weeks, alert_level), which renders the
 * starting state, so a reader without JavaScript sees the same numbers, just not the sliders
 * working. Illustrative numbers only; the site shows no buoy data.
 */
(function () {
  "use strict";

  var LEVELS = [   // [name, DHW from, meaning, colour token]; Warning and above need a HotSpot of 1 °C
    ["Bleaching Warning", 0, "Risk of possible bleaching", "alert-warning"],
    ["Alert Level 1", 4, "Risk of reef-wide bleaching", "alert-alert1"],
    ["Alert Level 2", 8, "Reef-wide bleaching; heat-sensitive corals die", "alert-alert2"],
    ["Alert Level 3", 12, "Risk of multi-species mortality", "alert-alert3"],
    ["Alert Level 4", 16, "Severe mortality, over half of corals", "alert-alert4"],
    ["Alert Level 5", 20, "Near-complete mortality, over 80% of corals", "alert-alert5"]
  ];
  var SCALE = 24;   // the strip runs 0–24 °C-weeks

  function dhw(hot, weeks) { return hot >= 1 ? Math.round(hot * Math.min(weeks, 12) * 10) / 10 : 0; }
  function level(hot, d) {
    if (hot <= 0) return ["No Stress", "At or below the warmest month's normal", "alert-nostress"];
    if (hot < 1) return ["Bleaching Watch", "Warm, not yet stressful", "alert-watch"];
    var at = LEVELS[0];
    LEVELS.forEach(function (l) { if (d >= l[1]) at = l; });
    return [at[0], at[2], at[3]];
  }

  function init(root) {
    var q = function (s) { return root.querySelector(s); };
    var hot = q("[data-dhw-hot]"), weeks = q("[data-dhw-weeks]");
    if (!hot || !weeks) return;
    var mark = q("[data-dhw-mark]"), tiers = root.querySelectorAll(".dhw-tiers li");

    // The slider's fill: the first background layer's width, so the track fills to the thumb.
    function paint(input) {
      var p = (input.value - input.min) / (input.max - input.min) * 100;
      input.style.backgroundSize = p + "% 2px, 100% 1px";
    }
    function update() {
      var h = +hot.value, w = +weeks.value, d = dhw(h, w), l = level(h, d);
      q("[data-dhw-hot-out]").textContent = h.toFixed(1) + " °C";
      q("[data-dhw-weeks-out]").textContent = w + (w === 1 ? " week" : " weeks");
      q("[data-dhw-value]").textContent = String(d);
      q("[data-dhw-level]").textContent = l[0];
      q("[data-dhw-meaning]").textContent = l[1];
      q("[data-dhw-swatch]").setAttribute("data-tier", l[2]);
      // The current tier at full strength, the rest dimmed; none when the HotSpot is under 1 °C.
      Array.prototype.forEach.call(tiers, function (li) {
        li.toggleAttribute("data-on", h >= 1 && li.getAttribute("data-tier") === l[2]);
      });
      if (mark) {
        mark.hidden = h < 1;   // below a 1 °C HotSpot nothing accumulates: no place on the strip
        // Moved by transform, not left: the marker spans the strip, so 100% is the full width.
        mark.style.transform = "translateX(" + (Math.min(d, SCALE) / SCALE * 100) + "%)";
      }
      paint(hot); paint(weeks);
    }
    hot.addEventListener("input", update);
    weeks.addEventListener("input", update);
    update();
  }

  function boot() { Array.prototype.forEach.call(document.querySelectorAll("[data-dhw]"), init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
