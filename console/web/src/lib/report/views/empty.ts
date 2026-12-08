import type { BlockView } from "./types";

/** Blocks that would print as nothing but a "No readings" note or a blank, so Print and Download
 * PDF leave them out; the preview still shows them, so the author sees why (audit 2, P2-56). */
export function emptyForPrint(view: BlockView | undefined): boolean {
  if (!view) return false;
  if (view.kind === "text") return view.paragraphs.length === 0;
  if ("sections" in view) return view.sections.length > 0 && view.sections.every((s) => s.status === "empty");
  return false;
}

/** A block whose buoys all have no readings says so once, naming them, instead of one
 * "No readings" note per buoy (audit 1, RP3). Any other view comes back unchanged. */
export function collapseEmpty(view: BlockView): BlockView {
  if (!("sections" in view) || view.sections.length < 2 || !view.sections.every((s) => s.status === "empty")) return view;
  const heading = view.sections.map((s) => s.heading).join(", ");
  const message = "No readings in this range. Widen the dates under Report settings.";
  return { ...view, sections: [{ ...view.sections[0], heading, note: "", message }] } as BlockView;
}
