"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/icon";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { FadeAway } from "./fade-away";

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** A wide, scrolling dialog for charts and tables; on a phone, a full-screen page with Back. */
  wide?: boolean;
  /** Asks before something is removed, reset or cut off. On a phone it stays a centred box. */
  confirm?: boolean;
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

function focusables(root: HTMLElement | null): HTMLElement[] {
  return root ? [...root.querySelectorAll<HTMLElement>(FOCUSABLE)] : [];
}

/** Modal task. Focus moves in, is trapped, and returns to the trigger on close. Rendered into
 * document.body, so the page column's container query (shell.css) cannot contain its backdrop.
 * On a phone it is a sheet from the bottom, unless it is `wide` or `confirm` (overlays.css). */
export function Dialog({ open, title, onClose, children, footer, wide = false, confirm = false }: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const phone = useMediaQuery(PHONE_QUERY);
  const isPage = phone && wide;

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    (dialogRef.current?.querySelector<HTMLElement>("[data-autofocus]") ?? focusables(dialogRef.current)[0] ?? dialogRef.current)?.focus();

    function onKeyDown(event: KeyboardEvent) {
      // A dropdown or menu inside the dialog handled this key (Escape closes just the list).
      if (event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const entries = focusables(dialogRef.current);
      if (entries.length === 0) return;
      const first = entries[0];
      const last = entries[entries.length - 1];
      const inside = dialogRef.current?.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;
  const dialog = createPortal(
    // A phone closes on the click: closing on the press would let the rest of the tap land on the page beneath.
    <div ref={scrimRef} className={confirm ? "sc-scrim sc-scrim--fixed sc-scrim--confirm" : "sc-scrim sc-scrim--fixed"}
      onPointerDown={(event) => !phone && event.target === event.currentTarget && onClose()}
      onClick={(event) => phone && event.target === event.currentTarget && onClose()}>
      <div ref={dialogRef} className={wide ? "sc-dialog sc-dialog--wide" : "sc-dialog"} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <div className="sc-dialog__head">
          <h2 className="sc-dialog__title" id={titleId}>{title}</h2>
          <button type="button" className="sc-key sc-key--icon" aria-label={isPage ? "Back" : "Close"} onClick={onClose}>
            <Icon name={isPage ? "chevron-left" : "close"} />
          </button>
        </div>
        {children}
        {footer && <div className="sc-dialog__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
  return <FadeAway of={scrimRef}>{dialog}</FadeAway>;
}
