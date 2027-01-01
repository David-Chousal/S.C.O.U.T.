"use client";

import { installTooltipWarmth } from "@/lib/tooltip-warmth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { FredPanel } from "@/components/assistant/fred-panel";
import { Banner } from "@/components/feedback/banner";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import { ApiError, type Session } from "@/lib/api/types";
import { DATA_CHANGED } from "@/lib/data-changed";
import { applyDisplay, applyTheme, DEFAULT_PREFERENCES, loadPreferences, savePreferences, type Preferences } from "@/lib/preferences";
import { FRED } from "@/lib/shell-layout";
import { PreferencesContext } from "@/lib/preferences-context";
import { PageHeadContext, type PageHeadValue } from "@/lib/page-head";
import { SessionContext } from "@/lib/session";
import { cachedSession, forgetSession, rememberSession } from "./session-cache";
import { ResizeHandle } from "./resize-handle";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";
import { useShellLayout } from "./use-shell-layout";

/** The page's title, with its own actions beside it and, on a page inside another, the way back above it. */
function PageHead({ title, parent, actions }: PageHeadValue & { actions?: ReactNode }) {
  return (
    <header className="sc-page-head">
      {parent && <nav className="sc-page-head__parent" aria-label="Breadcrumb"><Link className="sc-link" href={parent.href}>{parent.label}</Link></nav>}
      <h1 className="sc-page-head__title">{title}</h1>
      {actions && <div className="sc-page-head__actions">{actions}</div>}
    </header>
  );
}

interface AppShellProps {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}

/** The cache has no events to subscribe to: it only changes when this page writes it. */
const noSubscription = () => () => undefined;

type Load = { kind: "loading" } | { kind: "ready"; session: Session } | { kind: "failed"; message: string };


/** Every signed-in page: loads the session (or goes to sign-in), then sidebar, top bar, content. */
export function AppShell({ title, actions, children }: AppShellProps) {
  const router = useRouter();
  const [checked, setLoad] = useState<Load>({ kind: "loading" });
  // The last session answer (this tab's sessionStorage), read so hydration still matches the
  // prerendered "loading" frame and then shows the page before the re-check lands (audit 1, D14).
  const cached = useSyncExternalStore(noSubscription, cachedSession, () => null);
  const load: Load = checked.kind === "loading" && cached ? { kind: "ready", session: cached } : checked;
  // The static HTML is prerendered with the defaults; nothing that reads preferences renders
  // until the session loads, so reading storage here cannot cause a hydration mismatch. The
  // theme itself was already applied before paint by the boot script in app/layout.tsx.
  const [preferences, setPreferences] = useState<Preferences>(() =>
    typeof window === "undefined" ? DEFAULT_PREFERENCES : loadPreferences(),
  );
  const [stored, setStored] = useState(true);
  const [head, setHead] = useState<PageHeadValue | null>(null);
  // Fred mounts on first open and then stays, so it can slide shut and keep its conversation.
  const [fredOpen, setFredOpen] = useState(false);
  const [fredMounted, setFredMounted] = useState(false);
  const { shellRef, layout, collapsed, fred, fredMax, dragging, setDragging, resizeSide, toggleSide, resizeFred } = useShellLayout(fredOpen);
  const toggleFred = useCallback(() => {
    setFredMounted(true);
    setFredOpen((open) => !open);
  }, []);
  const closeFred = useCallback(() => {
    setFredOpen(false);
    document.querySelector<HTMLButtonElement>(".sc-top__fred")?.focus();
  }, []);

  const update = useCallback((change: Partial<Preferences>) => {
    const next = { ...preferences, ...change };
    applyTheme(next.theme);
    setStored(savePreferences(next));
    setPreferences(next);
  }, [preferences]);
  const preferencesValue = useMemo(() => ({ preferences, update, stored }), [preferences, update, stored]);

  useEffect(() => applyDisplay(preferences), [preferences]);

  // Follow-on tooltips show at once while the pointer moves between controls (P2-30).
  useEffect(() => installTooltipWarmth(document), []);

  useEffect(() => {
    let live = true;
    const check = () => void api.session().then(
      (session) => {
        rememberSession(session);
        if (live) setLoad({ kind: "ready", session });
      },
      (error: unknown) => {
        if (error instanceof ApiError && error.status === 401) forgetSession();
        if (!live) return;
        if (error instanceof ApiError && error.status === 401) router.replace("/login/");
        else setLoad({ kind: "failed", message: error instanceof Error ? error.message : "The console did not answer." });
      },
    );
    check();
    // A new name or role shows in the shell without a reload.
    window.addEventListener(DATA_CHANGED, check);
    return () => {
      live = false;
      window.removeEventListener(DATA_CHANGED, check);
    };
  }, [router]);

  if (load.kind !== "ready") {
    // The frame stays up while the session loads, so the page never flashes blank.
    return (
      <div className="sc-shell" ref={shellRef}>
        <TopBar railMenu={collapsed} />
        <Sidebar shortcuts={preferences.shortcuts} collapsed={collapsed} width={layout.sideWidth} />
        <div className="sc-shell__page">
          <main className="sc-main" aria-busy={load.kind === "loading"}>
            <PageHead title={title} />
            {load.kind === "loading"
              ? <span className="sc-tag">Checking your session…</span>
              : <Banner tone="failed">{load.message}</Banner>}
          </main>
        </div>
      </div>
    );
  }
  return (
    <SessionContext value={load.session}>
    <PreferencesContext value={preferencesValue}>
      <Toaster>
        <div ref={shellRef}
          className={`sc-shell${fredOpen ? " sc-shell--fred" : ""}${dragging ? " sc-shell--resizing" : ""}`}>
          <a className="sc-skip" href="#main">Skip to content</a>
          <TopBar user={load.session.user} fredOpen={fredOpen} onToggleFred={toggleFred} railMenu={collapsed} />
          <Sidebar shortcuts={preferences.shortcuts} collapsed={collapsed} width={layout.sideWidth}
            onResize={resizeSide} onDragging={setDragging} onToggle={toggleSide} fredOpen={fredOpen} onToggleFred={toggleFred} />
          <div className="sc-shell__page">
            <main className="sc-main" id="main" tabIndex={-1}>
              <PageHead title={head?.title ?? title} parent={head?.parent} actions={actions} />
              <PageHeadContext value={setHead}>{children}</PageHeadContext>
            </main>
          </div>
          <div id="sc-fred-dock" className="sc-fred-dock" aria-hidden={!fredOpen} inert={!fredOpen}>
            {fredMounted && (
              <>
                <ResizeHandle label="Fred's panel width" value={fred} min={FRED.min} max={fredMax} grows="left"
                  onResize={resizeFred} onDragging={setDragging} className="sc-resize--fred" />
                <FredPanel user={load.session.user} open={fredOpen} onClose={closeFred} />
              </>
            )}
          </div>
        </div>
      </Toaster>
    </PreferencesContext>
    </SessionContext>
  );
}
