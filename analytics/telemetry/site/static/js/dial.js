/* The day dial on the Buoy page ([data-day-dial]): one day on the buoy, in UTC.
 *
 * Without JavaScript the dial is complete: 48 wake dots, the three send slots. With it, the outer ring
 * fills in from midnight to the time now in UTC, ending in a dot, the caption names the next send and how long until it
 * (both kept current each half minute), and the first time the dial comes into view the wake dots
 * light up once around the clock and each send lands as the sweep reaches its time: its halo eases
 * open and its time fades in with it. Under reduced motion nothing moves; the ring and the caption
 * still update.
 */
(function () {
  "use strict";

  var CENTRE = 150;
  // No first-view sweep under reduced motion or on a phone (no scroll effects there); the ring
  // and the caption still update.
  var still = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 639px)").matches;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function clock(minute) { return pad(Math.floor(minute / 60)) + ":" + pad(minute % 60); }
  function wait(minutes) {
    var h = Math.floor(minutes / 60), m = minutes % 60;
    // Non-breaking spaces, so "4 h 27 min" never splits across lines.
    return (h ? h + "\u00a0h\u00a0" : "") + (h && !m ? "" : m + "\u00a0min");
  }

  function init(fig) {
    var sends = JSON.parse(fig.getAttribute("data-sends") || "[]");
    var hand = fig.querySelector("[data-now]"), arc = fig.querySelector("[data-now-arc]"), note = fig.querySelector("[data-dial-next]");
    if (!sends.length || !hand || !arc || !note) return;
    note.parentNode.insertBefore(document.createElement("br"), note);   // the live line under the caption

    function tick() {
      var d = new Date(), now = d.getUTCHours() * 60 + d.getUTCMinutes();
      hand.setAttribute("transform", "rotate(" + (now / 1440 * 360).toFixed(2) + " " + CENTRE + " " + CENTRE + ")");
      hand.setAttribute("opacity", "1");
      arc.setAttribute("stroke-dasharray", now + " 1440");
      var next = sends[0], gap = 1440;
      sends.forEach(function (s) {
        var g = (s - now + 1440) % 1440 || 1440;
        if (g < gap) { gap = g; next = s; }
      });
      note.textContent = "Now " + clock(now) + " · next send " + clock(next) + ", in " + wait(gap);
    }
    tick();
    setInterval(tick, 30000);

    // Once, on first view: the wakes light in order round the day, and each send lands as the
    // sweep reaches it, so the marks belong to the motion instead of arriving after it.
    if (still || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
    var STEP = 22;                                   // ms per half hour of the sweep
    var dots = Array.prototype.slice.call(fig.querySelectorAll("[data-wakes] circle"));
    var marks = Array.prototype.slice.call(fig.querySelectorAll("[data-send]"));
    var total = fig.querySelector("[data-send-total]");
    var EASE = "cubic-bezier(.2,.8,.2,1)";
    // Dim them now, while the dial is still off screen, so the sweep starts from dim, not a flicker.
    function set(el, o) { el.setAttribute("opacity", o); }
    dots.forEach(function (dot) { set(dot, 0.12); });
    marks.forEach(function (g) { set(g, 0); });
    if (total) set(total, 0);
    // Fades el in after delay; it is held at full opacity from then, the animation draws the rise.
    function rise(el, from, ms, delay) {
      el.animate([{ opacity: from }, { opacity: 1 }], { duration: ms, delay: delay, easing: EASE, fill: "backwards" });
      setTimeout(function () { set(el, 1); }, delay);
    }
    // A circle growing from its own centre (an SVG shape scales about its box only when told to).
    function grow(el, from, ms, delay) {
      el.style.transformBox = "fill-box"; el.style.transformOrigin = "center";
      el.animate([{ transform: "scale(" + from + ")" }, { transform: "scale(1)" }],
                 { duration: ms, delay: delay, easing: EASE, fill: "backwards" });
    }
    var watch = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      watch.disconnect();
      dots.forEach(function (dot, i) { rise(dot, 0.12, 260, i * STEP); });
      marks.forEach(function (g) {
        var at = +g.getAttribute("data-send") / 30 * STEP, rings = g.querySelectorAll("circle");
        rise(g, 0, 360, at);
        if (rings[0]) grow(rings[0], 0.2, 700, at);       // the halo opens
        if (rings[1]) grow(rings[1], 0.5, 420, at);       // the bead settles
      });
      if (total) rise(total, 0, 500, dots.length * STEP);
    }, { threshold: 0.45 });
    watch.observe(fig);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-day-dial]"), init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
