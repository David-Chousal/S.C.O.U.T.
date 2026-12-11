/* Scroll reveals — the one piece of scroll-dependent motion on the site.
 *
 * Progressive enhancement, three ways, because content must never be trapped invisible:
 *   1. No JavaScript      -> `html.js-reveal` is never set, so the hiding CSS never applies.
 *   2. This file fails to load -> the inline head script's watchdog clears the flag after 4s.
 *   3. No IntersectionObserver -> everything is revealed immediately below.
 * `prefers-reduced-motion: reduce` is handled in CSS, which keeps `.reveal` fully visible.
 *
 * Elements animate transform + opacity only, so the work stays on the compositor.
 */
(function () {
  "use strict";

  var root = document.documentElement;

  function revealAll() {
    var all = document.querySelectorAll(".reveal");
    for (var i = 0; i < all.length; i++) all[i].classList.add("is-in");
  }

  function start() {
    // Cancel the head watchdog: this file is alive, so the CSS may keep hiding until we say so.
    if (window.__scoutRevealWatchdog) {
      clearTimeout(window.__scoutRevealWatchdog);
      window.__scoutRevealWatchdog = null;
    }
    headerHidesOnScroll();
    menuHoldsThePage();

    // A phone gets no scroll effects (David, 2026-12-10), as under reduced motion: everything is
    // simply there, and the counts keep the final value already in the HTML.
    var still = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 639px)").matches;
    countdown();
    if (still || !("IntersectionObserver" in window)) {
      revealAll();
      headerOverHero();
      return;
    }
    countUp();

    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        io.unobserve(e.target);          // one-shot: never re-hide content the reader has seen
      }
    }, {
      // Fire a little before the element's top edge reaches the viewport bottom, so the motion
      // reads as "arriving" rather than "already there".
      rootMargin: "0px 0px -12% 0px",
      threshold: 0.01
    });

    var nodes = document.querySelectorAll(".reveal");
    for (var i = 0; i < nodes.length; i++) io.observe(nodes[i]);

    headerOverHero();
  }

  /* Days to a date (Home's count to Hawaii). The build writes the count on the day it ran;
   * this corrects it to today before the count-up reads it. Past the date it leaves the
   * build's text alone. */
  function countdown() {
    var nodes = document.querySelectorAll("[data-countdown]");
    for (var i = 0; i < nodes.length; i++) {
      var target = Date.parse(nodes[i].getAttribute("data-countdown") + "T00:00:00");
      var days = Math.ceil((target - Date.now()) / 86400000);
      if (days > 0) nodes[i].textContent = days.toLocaleString("en-US");
    }
  }

  /* Count-up (motion kit, ADR-0021): a `.fx-count` number climbs from 0 to the value already
   * written in it, once, as it arrives. The HTML holds the final value, so without JavaScript or
   * under reduced motion the reader simply sees it. Runs for one --dur-arrive. */
  function countUp() {
    var nodes = document.querySelectorAll(".fx-count");
    if (!nodes.length) return;
    var ms = parseFloat(getComputedStyle(root).getPropertyValue("--dur-arrive")) || 480;
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) continue;
        run(entries[i].target);
        io.unobserve(entries[i].target);
      }
    }, { rootMargin: "0px 0px -12% 0px" });
    for (var i = 0; i < nodes.length; i++) io.observe(nodes[i]);

    function run(el) {
      var text = el.textContent.trim();
      var target = parseFloat(text.replace(/,/g, ""));
      if (!isFinite(target)) return;
      var decimals = (text.split(".")[1] || "").replace(/\D.*$/, "").length;
      var start = null;
      function frame(t) {
        if (start === null) start = t;
        var k = Math.min(1, (t - start) / ms);
        var eased = 1 - Math.pow(1 - k, 3);
        el.textContent = k < 1 ? (target * eased).toLocaleString("en-US", {
          minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : text;
        if (k < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
  }

  /* The header steps aside while reading down the page and comes back on any scroll up (David,
   * 2026-12-10). One passive listener, coalesced to a frame. Never hidden within a header's
   * height of the top or while the phone menu is open. */
  function headerHidesOnScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var phone = window.matchMedia("(max-width: 639px)");   // the header stays put on a phone
    var last = window.scrollY || 0, queued = false;
    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        var y = Math.max(0, window.scrollY || 0), step = y - last;
        if (Math.abs(step) < 6) return;     // ignore jitter and momentum tails
        var menuOpen = !!header.querySelector(".nav-toggle:checked");
        if (phone.matches) { root.classList.remove("nav-away"); last = y; return; }   // stays put
        root.classList.toggle("nav-away", step > 0 && y > header.offsetHeight && !menuOpen);
        last = y;
      });
    }, { passive: true });
  }

  /* While the phone menu is open the page under it holds still. iOS Safari scrolls the page
   * through overflow:hidden on the root, which let a swipe on the sheet drag the page, collapse
   * the toolbars and resize the sheet mid-gesture (David, 2026-12-10: it "breaks when I scroll").
   * So the body is pinned where it was, and put back on close at the same place. The bar is fixed
   * while open (navigation.py), so pinning the body does not take the header with it. */
  function menuHoldsThePage() {
    var toggle = document.getElementById("nav-toggle");
    if (!toggle) return;
    var body = document.body, y = 0;
    function hold() {
      y = window.scrollY || 0;
      body.style.position = "fixed";
      body.style.top = -y + "px";
      body.style.left = body.style.right = "0";
    }
    function release() {
      if (body.style.position !== "fixed") return;
      body.style.position = body.style.top = body.style.left = body.style.right = "";
      window.scrollTo({ top: y, behavior: "instant" });
    }
    toggle.addEventListener("change", function () { toggle.checked ? hold() : release(); });
    // Leaving by a link and coming back (the back/forward cache) restores a closed menu.
    window.addEventListener("pageshow", function () {
      if (toggle.checked) { toggle.checked = false; }
      release();
    });
  }

  /* The home header floats transparent while it is over the hero photograph. Driven by a
   * sentinel spanning the hero rather than a scroll listener, so there is no per-frame
   * work: the observer fires twice per visit, on the way out and on the way back. */
  function headerOverHero() {
    var sentinel = document.querySelector(".hero-sentinel");
    if (!sentinel || !("IntersectionObserver" in window)) return;
    // Seed from the real scroll position rather than assuming the top: a visit that lands on
    // an in-page anchor starts scrolled, and a transparent header over sand would be unreadable.
    root.classList.toggle("at-top", (window.scrollY || 0) < 10);
    new IntersectionObserver(function (entries) {
      root.classList.toggle("at-top", entries[0].isIntersecting);
    }, { rootMargin: "0px" }).observe(sentinel);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
