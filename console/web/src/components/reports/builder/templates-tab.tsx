"use client";

import { useState } from "react";
import { ActionMenu, type ActionMenuItem } from "@/components/overlays/action-menu";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { PickTile } from "@/components/ui/pick-tile";
import { api } from "@/lib/api/client";
import type { BlockKind, ReportDocument } from "@/lib/report/document";
import { layoutOwner, sameLayout, type SavedLayout } from "@/lib/report/saved";
import { BUILT_IN_TEMPLATES, builtInDocument, fromTemplate } from "@/lib/report/templates";
import { BLOCK_GLYPHS } from "./block-glyphs";
import { useLayoutAction } from "./use-layout-action";

interface TemplatesTabProps {
  doc: ReportDocument;
  layouts: SavedLayout[];
  canEdit: boolean;
  isAdmin: boolean;
  /** The layout on the page is someone's own work, so replacing it asks first. */
  customized: boolean;
  /** The saved report on the page, if it is one. */
  saved: SavedLayout | null;
  dirty: boolean;
  onUse: (doc: ReportDocument) => void;
  onLayoutsChanged: () => void;
}

interface Choice { id: string; name: string; description: string; glyph: BlockKind; doc: ReportDocument; layout?: SavedLayout }

/** A saved template is drawn as its first block that says what it is about. */
const glyphOf = ({ blocks }: ReportDocument): BlockKind =>
  (blocks.find((b) => b.kind !== "title" && b.kind !== "text") ?? blocks[0])?.kind ?? "title";

function whatIsLost(saved: SavedLayout | null, dirty: boolean): string {
  if (!saved) return "This report has been customized, and the template replaces its blocks.";
  return dirty ? `Your changes to “${saved.name}” are not saved, and the template replaces them on the page.` : `“${saved.name}” stays saved; the template takes its place on the page.`;
}

/** Every template as a slim row, like the Blocks tab's: click one to use it. Another template, or a
 * new report nobody has edited, is replaced at once; a customized report asks first. */
export function TemplatesTab({ doc, layouts, canEdit, isAdmin, customized, saved, dirty, onUse, onLayoutsChanged }: TemplatesTabProps) {
  const [pending, setPending] = useState<Choice | null>(null);
  const [deleting, setDeleting] = useState<SavedLayout | null>(null);
  const act = useLayoutAction(onLayoutsChanged);
  const builtIn = BUILT_IN_TEMPLATES.map((t): Choice => ({ id: t.id, name: t.name, description: t.description, glyph: t.glyph, doc: builtInDocument(t, doc.variables) }));
  const own = layouts.filter((l) => l.kind === "template")
    .map((l): Choice => ({ id: l.id, name: l.name, description: layoutOwner(l), glyph: glyphOf(l.doc), doc: fromTemplate(l.doc, doc.variables), layout: l }));
  const groups = [{ title: "Built in", choices: builtIn }, { title: "Saved", choices: own }].filter((g) => g.choices.length > 0);

  const pick = (choice: Choice) => {
    if (sameLayout(choice.doc, doc)) return;
    if (customized) setPending(choice);
    else onUse(choice.doc);
  };
  const manage = (layout: SavedLayout): ActionMenuItem[] => [
    ...(isAdmin && layout.shared ? [{ label: layout.is_default ? "Stop using as default" : "Make default", icon: "check" as const,
      onSelect: () => void act(() => api.setDefaultTemplate(layout.id, !layout.is_default), layout.is_default ? "No default template now" : `“${layout.name}” starts new reports`) }] : []),
    { label: "Delete", icon: "trash", danger: true, onSelect: () => setDeleting(layout) },
  ];

  return (
    <div className="sc-palette-groups">
      {groups.map(({ title, choices }) => (
        <div key={title} className="sc-palette-group" role="group" aria-label={`${title} templates`}>
          <span className="sc-tag" aria-hidden="true">{title}</span>
          <div className="sc-palette sc-palette--rows">
            {choices.map((choice) => {
              const isActive = sameLayout(choice.doc, doc);
              return (
                <div key={choice.id} className={`sc-rb-template${isActive ? " is-active" : ""}`} aria-current={isActive || undefined}>
                  <PickTile name={choice.name} label={`Use ${choice.name}`} description={choice.description} glyph={BLOCK_GLYPHS[choice.glyph]} onPick={() => pick(choice)} />
                  {canEdit && choice.layout && <ActionMenu label={`${choice.name} actions`} alwaysMenu items={manage(choice.layout)} />}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <Dialog open={pending !== null} confirm title="Replace this report?" onClose={() => setPending(null)}
        footer={<><Key onClick={() => setPending(null)}>Keep editing</Key>
          <Key variant="primary" onClick={() => { if (pending) onUse(pending.doc); setPending(null); }}>Use template</Key></>}>
        <p>{whatIsLost(saved, dirty)} The buoys and dates stay, and Undo brings the layout back.</p>
      </Dialog>
      <Dialog open={deleting !== null} confirm title={`Delete ${deleting?.name}?`} onClose={() => setDeleting(null)}
        footer={<><Key onClick={() => setDeleting(null)}>Cancel</Key>
          <Key variant="danger" onClick={() => { if (deleting) void act(() => api.deleteReportLayout(deleting.id), `Deleted “${deleting.name}”`); setDeleting(null); }}>Delete template</Key></>}>
        <p>This deletes the template for everyone who can see it. Reports made from it are not affected.</p>
      </Dialog>
    </div>
  );
}
