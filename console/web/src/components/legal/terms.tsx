import { LegalContact as Contact, LegalPage } from "./legal-page";

/** The console's terms of use (David, 2026-12-10), written alongside the privacy page. Plain rules for
 * a student research project: who may use it and how, what the data is (and is not) good for, and
 * that the service comes with no promises. Like the privacy page, it describes the console as it is:
 * change the console, change this page in the same PR. */
export function Terms() {
  return (
    <LegalPage title="Terms of use" updated="10 December 2026">
      <p>
        The S.C.O.U.T. Console (console.scoutscu.com) is run by the S.C.O.U.T. team, a Santa Clara University senior design
        project, to watch and manage its reef-monitoring buoys. By signing in, as a team member or as a guest, you agree to
        these terms. Questions: <Contact />.
      </p>

      <h2>Who can use it</h2>
      <ul>
        <li>
          <strong>Team members</strong> sign in with an account an admin invited them to. Keep your sign-in to yourself: don&rsquo;t
          share your password, your session or an API token.
        </li>
        <li>
          <strong>Guests</strong> can look round without an account, view only: they see every page but cannot change anything,
          and other people&rsquo;s emails are hidden from them. A guest proves their email with a code or with Google or GitHub.
        </li>
      </ul>

      <h2>Use it fairly</h2>
      <ul>
        <li>Don&rsquo;t try to get past sign-in, a role or a limit, or into anyone else&rsquo;s account.</li>
        <li>
          Don&rsquo;t overload the console or copy it wholesale with scripts. For automated access, ask for an API token and use
          the console&rsquo;s API.
        </li>
        <li>Don&rsquo;t use it to send anyone unwanted email, for example by asking for guest codes for other people&rsquo;s addresses.</li>
        <li>
          Changes you make to buoys and settings reach real hardware in the water: make them only if you are on the team and know
          what they do.
        </li>
      </ul>
      <p>The team may limit, suspend or remove any account or guest that breaks these rules.</p>

      <h2>The data</h2>
      <p>
        Readings come from prototype buoys built by students. They can be late, missing or wrong, and the console flags what its
        quality checks catch, not everything. Use them for research and teaching, not for navigation, safety, or any decision
        where a wrong value could hurt someone. If you publish or share the data, say it comes from the S.C.O.U.T. project.
      </p>

      <h2>Fred, the assistant</h2>
      <p>
        Fred can be wrong: check its answers against the pages before relying on them. Fred changes nothing until you confirm,
        and anything you confirm is yours, as if you had made the change yourself.
      </p>

      <h2>No promises</h2>
      <p>
        The console is a student project, provided as it is. It may be down, slow or changed at any time, and it may close when
        the project ends. The team makes no promise that it will be available, accurate or fit for any purpose, and is not
        responsible for losses that come from using it, as far as the law allows.
      </p>

      <h2>Your information</h2>
      <p>
        What the console keeps about you, and how to have it deleted, is on the <a className="sc-link" href="/privacy/">privacy page</a>.
      </p>

      <h2>Changes</h2>
      <p>If these terms change, the date at the top changes with them. Using the console after that means you accept the new terms.</p>
    </LegalPage>
  );
}
