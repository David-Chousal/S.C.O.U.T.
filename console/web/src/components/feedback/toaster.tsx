"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";

/** What a failure without its own reason tells the person to do (audit 2, CP5: every error has a verb). */
const NEXT_STEP = "Try again. If it keeps failing, reload the page or ask an admin.";

export interface ToastInput {
  tone?: "ok" | "failed" | "neutral";
  title: string;
  detail?: string;
  /** One follow-up the person can take, such as Undo or Open (audit 2, P2-32). */
  action?: { label: string; onSelect: () => void };
}

interface Toast extends ToastInput {
  id: number;
}

// Long enough to read and to reach the action; pauses on hover and focus (WCAG 2.2.1).
const AUTO_DISMISS_MS = 5000;
const LEAVE_MS = 180;
const SWIPE_PX = 48;
const MAX_TOASTS = 3;
const ToastContext = createContext<{ show: (toast: ToastInput) => void } | null>(null);

/** useToast, or nothing outside a <Toaster> (sign-in pages, isolated tests). */
export function useOptionalToast(): { show: (toast: ToastInput) => void } | null {
  return useContext(ToastContext);
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <Toaster>.");
  return context;
}

function ToastView({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const failed = toast.tone === "failed";

  useEffect(() => {
    if (failed || paused || leaving) return;
    const timer = setTimeout(() => setLeaving(true), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [failed, paused, leaving]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => onDismiss(toast.id), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving, onDismiss, toast.id]);

  // Swipe it away: a drag sideways or up past a short distance dismisses it (2026-12-08).
  const start = useRef<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const release = () => {
    const swiped = Math.abs(drag.x) > SWIPE_PX || drag.y < -SWIPE_PX / 2;
    start.current = null;
    setDrag({ x: 0, y: 0 });
    if (swiped) setLeaving(true);
  };

  const toneClass = `${toast.tone && toast.tone !== "neutral" ? ` sc-toast--${toast.tone}` : ""}${leaving ? " sc-toast--leaving" : ""}`;
  return (
    <div
      className={`sc-toast${toneClass}`}
      role={failed ? "alert" : "status"}
      style={drag.x || drag.y ? { transform: `translate(${drag.x}px, ${Math.min(0, drag.y)}px)`, opacity: 1 - Math.min(0.6, Math.abs(drag.x) / 200) } : undefined}
      onPointerDown={(event) => { start.current = { x: event.clientX, y: event.clientY }; }}
      onPointerMove={(event) => { if (start.current) setDrag({ x: event.clientX - start.current.x, y: event.clientY - start.current.y }); }}
      onPointerUp={release}
      onPointerCancel={release}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onClick={() => setLeaving(true)}
      title="Click to dismiss"
    >
      <Icon name={failed ? "failed" : toast.tone === "ok" ? "check" : "info"} />
      {/* One line: the title, and for a failure what to do next; no subtitle (2026-12-08). */}
      <p className="sc-toast__body">
        <strong>{toast.title}</strong>
        {failed && <span> {toast.detail || NEXT_STEP}</span>}
      </p>
      {toast.action && (
        <button type="button" className="sc-link sc-toast__action"
          onClick={(event) => { event.stopPropagation(); toast.action?.onSelect(); setLeaving(true); }}>
          {toast.action.label}
        </button>
      )}
    </div>
  );
}

/** Provides useToast() and renders the toasts as small banners dropping from the top centre. */
export function Toaster({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)), []);
  const show = useCallback((input: ToastInput) => {
    const id = nextId.current++;
    setToasts((current) => [{ ...input, id }, ...current].slice(0, MAX_TOASTS));
  }, []);
  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext value={value}>
      {children}
      <div className="sc-toasts">
        {toasts.map((toast) => <ToastView key={toast.id} toast={toast} onDismiss={dismiss} />)}
      </div>
    </ToastContext>
  );
}
