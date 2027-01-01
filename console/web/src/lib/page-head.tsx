"use client";

import { createContext, useContext, useLayoutEffect } from "react";

/** A page head that depends on loaded data: the thing's own name, and the page it belongs to. */
export interface PageHeadValue {
  title: string;
  parent?: { label: string; href: string };
}

export const PageHeadContext = createContext<(head: PageHeadValue | null) => void>(() => undefined);

/** Put a loaded thing's name in the page title ("Reef north" instead of "Fleet"), with a link back
 * to the page it belongs to, for as long as the caller is on screen. Pass undefined while loading. */
export function usePageHead(title: string | undefined, parentLabel: string, parentHref: string): void {
  const setHead = useContext(PageHeadContext);
  useLayoutEffect(() => {
    if (title === undefined) return undefined;
    setHead({ title, parent: { label: parentLabel, href: parentHref } });
    return () => setHead(null);
  }, [setHead, title, parentLabel, parentHref]);
}
