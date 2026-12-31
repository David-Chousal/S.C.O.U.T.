"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";

/** A menu, list or picker as a phone's sheet from the bottom, over a dimmed page. A tap outside
 * closes it on the click, not the press, so the rest of the tap cannot land on the page beneath.
 * The child draws itself (`.sc-menu--sheet`). */
export function MenuSheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return createPortal(
    <div className="sc-scrim sc-scrim--fixed sc-scrim--menu" onClick={(event) => event.target === event.currentTarget && onClose()}>
      {children}
    </div>,
    document.body,
  );
}
