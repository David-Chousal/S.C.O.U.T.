import { LegalContact as Contact, LegalPage } from "./legal-page";

/** The console's privacy policy (2026-12-10; Google requires one before Google sign-in is published).
 * Every period and service named here is what the Worker does today: change the code, change this
 * page in the same PR. Light and readable without signing in, like the other signed-out pages. */
export function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy" updated="31 December 2026">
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
          <strong>Two-factor sign-in, if you turn it on:</strong> the secret your authenticator app shares with the console, kept
          encrypted, and hashes of your recovery codes. Deleted when you turn it off.
        </li>
        <li>
          <strong>Where you&rsquo;re signed in:</strong> for each sign-in, the browser and system it came from (such as
          &ldquo;Chrome on macOS&rdquo;), when you signed in and when you last used it, so you can spot and sign out a device
          under Settings → Account. Deleted when you sign out, or the next time anyone signs in after its 7 days end.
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
          <strong>Email alerts you turn on:</strong> your rules, any quiet hours and their time zone, and a history of alerts sent, kept 90 days.
        </li>
        <li>
          <strong>Reports and images:</strong> a downloaded CSV is deleted after 2 days; an image you add to a report is kept
          with the report, for up to a year.
        </li>
        <li>
          <strong>Field log entries:</strong> the work you log on a buoy, your name and your note, kept until someone deletes them or
          the buoy; photos are kept up to 2 years. Location data is removed from a photo before it leaves your device. Everyone who
          can sign in, guests included, can see the log.
        </li>
        <li>
          <strong>Your network address:</strong> used only to limit repeated sign-in attempts, and kept 15 minutes.
        </li>
      </ul>

      <h2>Why it keeps it</h2>
      <p>
        Only to run the console: to sign you in and keep you signed in, to show who you are and what you may do, to email you
        what you ask for (an invite, a reset link, a guest code, an alert), to record who changed what, and to stop repeated
        sign-in attempts. It is never used for advertising, never sold, and never used to build a profile of you.
      </p>

      <h2>Google user data</h2>
      <p>If you choose <strong>Sign in with Google</strong>, the console handles your Google data like this:</p>
      <ul>
        <li>
          <strong>What it receives:</strong> through Google&rsquo;s sign-in, with the <code>openid</code>, <code>email</code> and{" "}
          <code>profile</code> scopes only, your Google account ID, your email address (and that Google has verified it) and your
          name. Nothing else: no Gmail, Drive, Calendar or contacts, and no photo is kept.
        </li>
        <li>
          <strong>How it uses it:</strong> the account ID and email sign you in and match you to your invite or guest account;
          the name and email are shown in the console as yours; the email receives the console&rsquo;s emails you ask for. It is
          not used for anything else.
        </li>
        <li>
          <strong>How it stores it:</strong> with your account, in the console&rsquo;s database on Cloudflare, until your account
          is deleted. The access token Google returns is used once, to read those details during sign-in, and is not stored.
        </li>
        <li>
          <strong>Who it is shared with:</strong> no one outside the S.C.O.U.T. team. Team members see each other&rsquo;s names and
          emails; guests see emails hidden. It is not sold, not used for advertising, and not used to develop or train AI models.
        </li>
        <li>
          <strong>Deleting it:</strong> email <Contact /> and your account and the Google data with it are deleted, leaving the
          backups within 35 days. You can also remove the console&rsquo;s access at any time in your Google Account, under{" "}
          <a className="sc-link" href="https://myaccount.google.com/connections">Third-party apps and services</a>.
        </li>
      </ul>
      <p>
        The console&rsquo;s use of information received from Google APIs adheres to the{" "}
        <a className="sc-link" href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>,
        including the Limited Use requirements.
      </p>
      <p>
        <strong>GitHub sign-in</strong> works the same way with the <code>read:user</code> and <code>user:email</code> scopes: your
        GitHub account ID, verified primary email and name, used and kept as above. You can revoke it in GitHub under Settings →
        Applications.
      </p>

      <h2>Cookies and your browser</h2>
      <p>
        The console sets only the cookies it needs to sign you in: your session (up to 7 days, or until you sign out), a
        short one that guards a Google or GitHub sign-in (10 minutes), another while a two-factor code is awaited (10 minutes),
        and a one-time message after a failed sign-in. There
        are no advertising or tracking cookies, no analytics, and no scripts from other sites. Your choices
        under Settings → This browser stay in your own browser&rsquo;s storage.
      </p>

      <h2>Fred, the assistant</h2>
      <p>
        What you type to Fred is sent to Google&rsquo;s Gemini API, on its free tier, where Google may review it: don&rsquo;t
        share personal information with Fred. Fred is told your role, never your name or email. When you ask who changed
        something (in the activity log or a buoy&rsquo;s settings), the answer can include the names of the team members who
        made the changes; emails are never sent. If Gemini is busy,
        a smaller model on Cloudflare answers instead. The console doesn&rsquo;t store the conversation; it keeps only how many
        questions each person asked that day.
      </p>

      <h2>Who else handles it</h2>
      <ul>
        <li><strong>Cloudflare</strong> runs the console and stores its database and files.</li>
        <li><strong>Resend</strong> sends the console&rsquo;s emails: invites, password resets, guest codes, alerts and notices about changes to your sign-in.</li>
        <li><strong>Google and GitHub</strong> handle sign-in, only if you choose them; <strong>Google</strong> also answers Fred.</li>
      </ul>
      <p>Nothing is sold or shared with anyone else. The data stays with the S.C.O.U.T. team.</p>

      <h2>How it is protected</h2>
      <p>
        Everything travels over HTTPS. Passwords, guest codes, recovery codes, sign-in links and API tokens are stored only as hashes,
        two-factor secrets are encrypted with a key kept outside the database, and the
        console&rsquo;s own keys are held by Cloudflare, not in its code. Each person sees and changes only what their role
        allows, and every change is logged.
      </p>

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
    </LegalPage>
  );
}
