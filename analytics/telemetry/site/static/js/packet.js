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
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-packet]"), init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
