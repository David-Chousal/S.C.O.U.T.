import type { BlockView } from "./types";

/** Blocks that would print as nothing but a "No readings" note or a blank, so Print and Download
 * PDF leave them out; the preview still shows them, so the author sees why (audit 2, P2-56). */
export function emptyForPrint(view: BlockView | undefined): boolean {
  if (!view) return false;
  if (view.kind === "text") return view.paragraphs.length === 0;
  if ("sections" in view) return view.sections.length > 0 && view.sections.every((s) => s.status === "empty");
  return false;
}
