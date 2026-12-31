"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { EmptyState } from "./empty-state";

const never = () => () => {};

/** The 404 page's body, inside the shell so the menu is right there (audit 2, P2-44). The address
 * is read in the browser: the console is a static export, so it is not known when the page is built. */
export function NotFoundBody() {
  const path = useSyncExternalStore(never, () => window.location.pathname, () => "");
  return (
    <EmptyState status="404" title="No such page" action={<Link className="sc-key sc-key--sm sc-key--primary" href="/">Go to the Dashboard</Link>}>
      {path ? `There's no page at ${path}.` : "There's no page at this address."}
    </EmptyState>
  );
}
