/* The day dial on the Buoy page ([data-day-dial]): one day on the buoy, in UTC.
 *
 * Without JavaScript the dial is complete: 48 wake dots, the three send slots. With it, the outer ring
 * fills in from midnight to the time now in UTC, ending in a dot, the caption names the next send and how long until it
 * (both kept current each half minute), and the first time the dial comes into view the wake dots
 * light up once around the clock, then the send marks arrive. Under reduced motion nothing moves;
 * the ring and the caption still update.
 */
(function () {
  "use strict";

  var CENTRE = 150;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    // Once, on first view: the wakes light in order round the day, then the sends.
    if (still || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
    var dots = Array.prototype.slice.call(fig.querySelectorAll("[data-wakes] circle"));
    var marks = fig.querySelector("[data-sends-marks]");
    // Dim them now, while the dial is still off screen, so the sweep starts from dim, not a flicker.
    function set(el, o) { el.setAttribute("opacity", o); }
    dots.forEach(function (dot) { set(dot, 0.12); });
    if (marks) set(marks, 0);
    function rise(el, from, ms, delay) {
      el.animate([{ opacity: from }, { opacity: 1 }], { duration: ms, delay: delay, easing: "ease-out" })
        .onfinish = function () { set(el, 1); };
      setTimeout(function () { set(el, 1); }, delay);   // held at 1 from its start, the animation draws the rise
    }
    var watch = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      watch.disconnect();
      dots.forEach(function (dot, i) { rise(dot, 0.12, 260, i * 22); });
      if (marks) rise(marks, 0, 420, dots.length * 22);
    }, { threshold: 0.45 });
    watch.observe(fig);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-day-dial]"), init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
