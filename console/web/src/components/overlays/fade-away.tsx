"use client";

import { useLayoutEffect, type ReactNode, type RefObject } from "react";

const withDescendants = (root: HTMLElement): Element[] => [root, ...root.querySelectorAll("*")];

/** Leaves a picture of `node` in its place while it fades (`.is-leaving`, overlays.css), then takes
 * it away. The picture is inert and has no ids or dialog role, so nothing finds or focuses it. */
function leavePicture(node: HTMLElement): void {
  const parent = node.parentElement;
  if (!parent || typeof node.getAnimations !== "function") return;
  const scrolls = withDescendants(node).map((element) => element.scrollTop);
  const picture = node.cloneNode(true) as HTMLElement;
  const copies = withDescendants(picture);
  copies.forEach((copy) => {
    copy.removeAttribute("id");
    if (copy.getAttribute("role") === "dialog") copy.removeAttribute("role");
  });
  picture.inert = true;
  picture.setAttribute("aria-hidden", "true");
  picture.classList.add("is-leaving");

  // Once React has removed the node, before the next paint. Still there: only an effect re-ran.
  queueMicrotask(() => {
    if (node.isConnected || !parent.isConnected) return;
    parent.append(picture);
    scrolls.forEach((top, index) => { if (top) copies[index].scrollTop = top; });
    // No animation (Reduce motion): gone at once.
    void Promise.allSettled(picture.getAnimations().map((animation) => animation.finished)).then(() => picture.remove());
  });
}

/** Wraps a menu or dialog while it is open, so it fades out when it closes. The real one is gone at
 * once, as before; `of` is its outermost element. While `replaced` holds something, another box is
 * taking its place, so there is nothing to fade. */
export function FadeAway({ of, replaced, children }: { of: RefObject<HTMLElement | null>; replaced?: RefObject<unknown>; children: ReactNode }) {
  useLayoutEffect(() => () => {
    if (of.current && !replaced?.current) leavePicture(of.current);
  }, [of, replaced]);
  return children;
}
