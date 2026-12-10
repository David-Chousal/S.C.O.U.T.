import { LightTheme } from "@/components/auth/light-theme";
import { Icon } from "@/components/ui/icon";

const CONTACT = "console@scoutscu.com";

function Contact() {
  return <a className="sc-link" href={`mailto:${CONTACT}`}>{CONTACT}</a>;
}

/** The console's privacy policy (2026-12-10; Google requires one before Google sign-in is published).
 * Every period and service named here is what the Worker does today: change the code, change this
 * page in the same PR. Light and readable without signing in, like the other signed-out pages. */
export function PrivacyPolicy() {
  return (
    <div className="sc-legal">
      <LightTheme />
      <header className="sc-legal__bar">
        <a className="sc-wordmark" href="/login/">S.C.O.U.T. <span className="sc-tag">Console</span></a>
      </header>
      <main className="sc-legal__page">
        <article className="sc-legal__article">
          <h1>Privacy</h1>
          <p className="sc-legal__date">Last updated 10 December 2026</p>
          <p>
            The S.C.O.U.T. Console (console.scoutscu.com) is where the S.C.O.U.T. team, a Santa Clara University senior design
            project, watches its reef-monitoring buoys. This page says what the console keeps about the people who use it, why,
            for how long, and who else handles it. Questions or requests: <Contact />.
          </p>

          <h2>What the console keeps</h2>
          <ul>
            <li>
              <strong>Your account:</strong> your email, your name and your role. If you set a password, only a salted hash of it
              (PBKDF2), never the password itself.
            </li>
            <li>
              <strong>Google or GitHub sign-in:</strong> the account ID and the verified email and name that the provider shares.
              The console asks Google only for <code>openid</code>, <code>email</code> and <code>profile</code>, and GitHub only
              for <code>read:user</code> and <code>user:email</code>: nothing else from either account.
            </li>
            <li>
              <strong>Guests:</strong> the name and email you give. The 6-digit code we email you is stored only as a hash and is
              deleted once used or after 10 minutes. Guests see other people&rsquo;s emails hidden.
            </li>
            <li>
              <strong>What you change:</strong> an activity log records changes made in the console (buoy settings, people,
              devices) and who made them, so the team can see what happened.
            </li>
            <li>
              <strong>Email alerts you turn on:</strong> your rules, and a history of alerts sent, kept 90 days.
            </li>
            <li>
              <strong>Reports and images:</strong> a downloaded CSV is deleted after 2 days; an image you add to a report is kept
              with the report, for up to a year.
            </li>
            <li>
              <strong>Your network address:</strong> used only to limit repeated sign-in attempts, and kept 15 minutes.
            </li>
          </ul>

          <h2>Cookies and your browser</h2>
          <p>
            The console sets only the cookies it needs to sign you in: your session (up to 7 days, or until you sign out), a
            short one that guards a Google or GitHub sign-in (10 minutes), and a one-time message after a failed sign-in. There
            are no advertising or tracking cookies, no analytics, and no scripts from other sites. Your theme, time zone and
            shortcut choices stay in your own browser&rsquo;s storage.
          </p>

          <h2>Fred, the assistant</h2>
          <p>
            What you type to Fred is sent to Google&rsquo;s Gemini API, on its free tier, where Google may review it: don&rsquo;t
            share personal information with Fred. The console doesn&rsquo;t store the conversation; it keeps only how many
            questions each person asked that day.
          </p>

          <h2>Who else handles it</h2>
          <ul>
            <li><strong>Cloudflare</strong> runs the console and stores its database and files.</li>
            <li><strong>Resend</strong> sends the console&rsquo;s emails: invites, password resets, guest codes and alerts.</li>
            <li><strong>Google and GitHub</strong> handle sign-in, only if you choose them; <strong>Google</strong> also answers Fred.</li>
          </ul>
          <p>Nothing is sold or shared with anyone else. The data stays with the S.C.O.U.T. team.</p>

          <h2>Backups</h2>
          <p>
            A copy of the database is saved every night and before each update, and kept 35 days. Backups leave out sessions
            and network addresses.
          </p>

          <h2>Your choices</h2>
          <p>
            You can sign out of every device from Settings → Account. To have your account and its data deleted, or to ask what
            the console holds about you, email <Contact />; anything deleted also leaves the backups within 35 days.
          </p>

          <h2>Changes</h2>
          <p>If this page changes, the date at the top changes with it.</p>

          <p className="sc-legal__back">
            <a className="sc-link" href="/login/"><Icon name="chevron-left" />Back to sign in</a>
          </p>
        </article>
      </main>
    </div>
  );
}
