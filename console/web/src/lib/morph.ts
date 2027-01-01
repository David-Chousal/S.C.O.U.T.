import { flushSync } from "react-dom";

/** The system's choice, or this console's own Reduce motion setting. */
const prefersReducedMotion = (): boolean =>
  document.documentElement.hasAttribute("data-reduced-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Makes a state change as a view transition: elements sharing a `view-transition-name` before and
 * after glide and morph into each other (layout-editing.css names them). Where the browser has no
 * view transitions, or the person asked for less motion, the change is immediate. */
export function morph(update: () => void): void {
  if (typeof document.startViewTransition !== "function" || prefersReducedMotion()) {
    update();
    return;
  }
  const transition = document.startViewTransition(() => flushSync(update));
  // Rejects when the animation is skipped (a hidden tab, or a second press); the update still ran.
  transition.ready.catch(() => undefined);
}

/** --dur-3, as the view transitions above. */
const BOX_MS = 240;

/** Glides and resizes `node` from where another box was into its own place, while its contents
 * (`items`) fade in, so one box seems to turn into the other. Nothing with less motion asked for. */
export function morphBox(node: HTMLElement, from: DOMRect, items: readonly HTMLElement[]): void {
  node.style.animation = "none"; // It takes over from a box already on screen, so it does not fade in.
  if (typeof node.animate !== "function" || prefersReducedMotion()) return;
  const to = node.getBoundingClientRect();
  const timing = { duration: BOX_MS, easing: getComputedStyle(node).getPropertyValue("--ease-out").trim() || "ease-out" };
  const held = { overflow: "hidden", alignContent: "start" };
  node.animate([
    { ...held, transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, width: `${from.width}px`, height: `${from.height}px` },
    { ...held, transform: "none", width: `${to.width}px`, height: `${to.height}px` },
  ], timing);
  items.forEach((item) => item.animate([{ opacity: 0 }, { opacity: 1 }], timing));
}
