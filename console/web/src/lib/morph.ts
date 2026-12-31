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
