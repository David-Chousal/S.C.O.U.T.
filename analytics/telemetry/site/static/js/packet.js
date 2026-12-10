/* The packet inspector on the Buoy page ([data-packet]).
 *
 * Pointing at, focusing or tapping a field in the strip selects it: its bytes light in the strip
 * and the hex dump, and the detail pane shows its name, byte range, raw bytes and decoded value.
 * Left and right arrow keys step through the fields. Without JavaScript the page shows the
 * temperature field selected and the full table under "All 15 fields". The detail text is
 * written by the site builder (pages/buoy.py), never by a reader, so it is set as markup.
 */
(function () {
  "use strict";

  function init(root) {
    var keys = Array.prototype.slice.call(root.querySelectorAll(".pk[data-f]"));
    var bytes = Array.prototype.slice.call(root.querySelectorAll(".pk-byte[data-f]"));
    var detail = root.querySelector(".pk-detail");
    if (!keys.length || !detail) return;
    var current = null;

    function select(key) {
      if (key === current) return;
      current = key;
      var f = key.getAttribute("data-f");
      keys.forEach(function (k) { k.classList.toggle("on", k === key); });
      bytes.forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-f") === f); });
      detail.innerHTML = key.getAttribute("data-detail");
    }

    keys.forEach(function (key, i) {
      key.addEventListener("pointerenter", function () { select(key); });
      key.addEventListener("focus", function () { select(key); });
      key.addEventListener("click", function () { select(key); });
      key.addEventListener("keydown", function (e) {
        var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        keys[(i + step + keys.length) % keys.length].focus();
      });
    });
    current = root.querySelector(".pk.on");

    // Hold the detail pane at the height of its tallest field, so the window never grows or
    // shrinks as fields are selected (David, 2026-12-10). Measured in a hidden copy at the
    // pane's own width, and again whenever that width changes.
    var probe = detail.cloneNode(false);
    probe.removeAttribute("aria-live");
    probe.setAttribute("aria-hidden", "true");
    probe.className += " pk-probe";
    detail.parentNode.appendChild(probe);
    var width = -1;
    function fit() {
      var w = detail.clientWidth;
      if (w === width) return;
      width = w;
      probe.style.width = w + "px";
      var tallest = 0;
      keys.forEach(function (k) {
        probe.innerHTML = k.getAttribute("data-detail");
        tallest = Math.max(tallest, probe.offsetHeight);
      });
      probe.innerHTML = "";
      detail.style.minHeight = tallest + "px";
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(detail.parentNode);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { width = -1; fit(); });
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-packet]"), init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
