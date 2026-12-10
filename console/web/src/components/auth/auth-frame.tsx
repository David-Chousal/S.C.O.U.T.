import type { Viewport } from "next";
import type { ReactNode } from "react";
import { LightTheme } from "./light-theme";
import { OceanVideo } from "./ocean-video";

/** A phone's browser bar matches the white page, even at night (the layout's follows the theme). */
export const SIGNED_OUT_VIEWPORT: Viewport = { themeColor: "#ffffff" };

/** The signed-out layout: the wordmark and the form on the left, a looping ocean panel on the right
 * with the brand copy over it (hidden on phones). The form is the page's main landmark and its
 * heading the page's H1; the slogan is brand copy, not the title (audit 1, A3). Always light, whatever
 * theme the reader saved (LightTheme, and the boot script skips these pages). */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="sc-login">
      <LightTheme />
      <div className="sc-login__side">
        <header className="sc-login__bar">
          <span className="sc-wordmark">S.C.O.U.T. <span className="sc-tag">Console</span></span>
        </header>
        <main className="sc-login__form">{children}</main>
        <footer className="sc-login__foot">
          <a className="sc-link" href="/privacy/">Privacy</a>
          <a className="sc-link" href="/terms/">Terms</a>
        </footer>
      </div>
      <aside className="sc-login__art" aria-label="About the console">
        <OceanVideo />
        <div className="sc-login__lede">
          <p className="sc-login__slogan">Low-cost reef monitoring, run from the shore.</p>
          <p className="sc-login__about">Every buoy&rsquo;s readings and settings, the shore stations and the team, in one place.</p>
        </div>
      </aside>
    </div>
  );
}
