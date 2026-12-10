/* Looping scene video (ADR-0021 §1). Plays a [data-loop] video only while it is on screen,
 * pauses it off screen, and shows its pause key (WCAG 2.2.2). Under prefers-reduced-motion the
 * video stays on its poster and the key stays hidden. Loaded once per loop; the flag below
 * makes later copies no-ops.
 */
(function () {
  "use strict";
  if (window.__scoutLoop) return;
  window.__scoutLoop = true;

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function init(fig) {
    var video = fig.querySelector("video");
    var key = fig.querySelector(".loop-key");
    var label = fig.querySelector(".loop-key-label");
    if (!video || !key || reduced) return;
    var heldByReader = false;
    var onScreen = false;

    function play() {
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* autoplay refused: the poster stays */ });
    }
    function show() {
      key.setAttribute("aria-pressed", heldByReader ? "true" : "false");
      label.textContent = heldByReader ? "Play video" : "Pause video";
    }

    key.hidden = false;
    show();
    key.addEventListener("click", function () {
      heldByReader = !heldByReader;
      if (heldByReader) video.pause(); else if (onScreen) play();
      show();
    });

    if (!("IntersectionObserver" in window)) return;   // no observer: never autoplay
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen && !heldByReader) {
        video.preload = "auto";
        play();
      } else {
        video.pause();
      }
    }, { threshold: 0.25 }).observe(fig);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-loop]"), init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
