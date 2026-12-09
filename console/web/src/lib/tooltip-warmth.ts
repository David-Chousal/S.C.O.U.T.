// Tooltips wait 400 ms before the first one shows, then show at once while the pointer moves
// between controls, as in Linear and Stripe (audit 2, P2-30). The CSS reads data-tip-warm on <html>.

const HOST = ".sc-tip-host";
const SHOW_DELAY_MS = 400;
const WARM_FOR_MS = 1000;

/** Listens on `doc` and returns a function that stops listening. */
export function installTooltipWarmth(doc: Document): () => void {
  let enteredAt = 0;
  let leftShownAt = -Infinity;
  const root = doc.documentElement;

  function onOver(event: Event) {
    const host = (event.target as Element | null)?.closest?.(HOST);
    if (!host) return;
    enteredAt = Date.now();
    if (enteredAt - leftShownAt <= WARM_FOR_MS) root.setAttribute("data-tip-warm", "");
    else root.removeAttribute("data-tip-warm");
  }

  function onOut(event: Event) {
    const host = (event.target as Element | null)?.closest?.(HOST);
    if (!host) return;
    // Only a tooltip that was actually shown warms the next one.
    if (Date.now() - enteredAt >= SHOW_DELAY_MS || root.hasAttribute("data-tip-warm")) leftShownAt = Date.now();
  }

  doc.addEventListener("pointerover", onOver);
  doc.addEventListener("pointerout", onOut);
  return () => {
    doc.removeEventListener("pointerover", onOver);
    doc.removeEventListener("pointerout", onOut);
    root.removeAttribute("data-tip-warm");
  };
}
