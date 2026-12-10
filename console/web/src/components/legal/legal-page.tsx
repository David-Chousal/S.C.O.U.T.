import type { ReactNode } from "react";
import { LightTheme } from "@/components/auth/light-theme";
import { Icon } from "@/components/ui/icon";

export const LEGAL_CONTACT = "console@scoutscu.com";

/** The contact address, as a mail link. */
export function LegalContact() {
  return <a className="sc-link" href={`mailto:${LEGAL_CONTACT}`}>{LEGAL_CONTACT}</a>;
}

/** The frame the legal pages (privacy, terms) share: the wordmark bar, one reading column with the
 * title and its date, and a way back to sign-in. Readable signed out and always light, like the other
 * signed-out pages. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="sc-legal">
      <LightTheme />
      <header className="sc-legal__bar">
        <a className="sc-wordmark" href="/login/">S.C.O.U.T. <span className="sc-tag">Console</span></a>
      </header>
      <main className="sc-legal__page">
        <article className="sc-legal__article">
          <h1>{title}</h1>
          <p className="sc-legal__date">Last updated {updated}</p>
          {children}
          <p className="sc-legal__back">
            <a className="sc-link" href="/login/"><Icon name="chevron-left" />Back to sign in</a>
          </p>
        </article>
      </main>
    </div>
  );
}
