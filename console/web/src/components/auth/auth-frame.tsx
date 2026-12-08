import type { ReactNode } from "react";

/** The signed-out layout: brand panel left (hidden on phones), the form right. The form is the
 * page's main landmark and its heading the page's H1; the slogan is brand copy, not the title
 * (audit 1, A3). The bar motif that read as a loading indicator is gone (AU3). */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="sc-login">
      <aside className="sc-login__art" aria-label="About the console">
        <span className="sc-wordmark">S.C.O.U.T. <span className="sc-tag">Console</span></span>
        <div className="sc-login__lede">
          <p className="sc-login__slogan">Low-cost reef monitoring, run from the shore.</p>
          <p className="sc-login__about">Every buoy&rsquo;s readings and settings, the shore stations and the team, in one place.</p>
        </div>
      </aside>
      <main className="sc-login__form">{children}</main>
    </div>
  );
}
