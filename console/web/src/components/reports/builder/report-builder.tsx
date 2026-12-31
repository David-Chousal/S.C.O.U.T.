"use client";

import { useState, type ReactNode } from "react";
import { Banner } from "@/components/feedback/banner";
import { ActionMenu, type ActionMenuItem } from "@/components/overlays/action-menu";
import { Key } from "@/components/ui/key";
import { isCustomized, plainStart, type SavedLayout, type Start } from "@/lib/report/saved";
import { Inspector } from "./inspector";
import { BlocksTab, LibraryPanel } from "./library-panel";
import { OutlineTab } from "./outline-tab";
import { useBlockDrag } from "./use-block-drag";
import { useReportActions } from "./report-actions";
import { MeasureColumn } from "./report-pages";
import { ReportPreview } from "./report-preview";
import { ReportToolbar } from "./report-toolbar";
import { useReportContent, type ReportBuoy } from "./use-report-content";
import { useReportEditor } from "./use-report-editor";
import { SavedReportsDialog } from "./saved-reports-dialog";
import { SaveAsDialog, SaveState } from "./save-controls";
import { TemplatesTab } from "./templates-tab";
import { useSavedReport } from "./use-saved-report";
import type { ReportDocument } from "@/lib/report/document";
import { periodMismatch } from "@/lib/report/period";

interface ReportBuilderProps {
  buoys: ReportBuoy[];
  /** Variables the Worker allows (REPORT_COLUMNS). */
  columns: string[];
  canDownload: boolean;
  /** Members and admins edit blocks; guests change only the report-wide variables. */
  canEdit: boolean;
  /** When the page opened, ms; presets count back from it. Passed in so tests are fixed. */
  now: number;
  onCreated: (link: string) => void;
  /** The recent CSVs list, shown in the left panel. */
  recent: ReactNode;
  /** What to open (saved/saved.ts chooseStart); the plain report when absent. */
  start?: Start;
  /** Saved reports and templates this person can open. */
  layouts?: SavedLayout[];
  onLayoutsChanged?: () => void;
  /** Admins choose the team's default template. */
  isAdmin?: boolean;
  /** The signed-in account: unsaved drafts are kept per account. */
  userId?: string;
}

const NO_LAYOUTS: SavedLayout[] = [];

/** The Reports page as a builder: report-wide variables in the toolbar, the live paper preview in
 * the centre, and panels either side (docs/engineering/console-report-builder-plan.md). */
export function ReportBuilder({ buoys, columns, canDownload, canEdit, now, onCreated, recent, start, layouts = NO_LAYOUTS,
  onLayoutsChanged = () => undefined, isAdmin = false, userId = "local" }: ReportBuilderProps) {
  const [opened] = useState<Start>(() => start ?? { doc: plainStart(buoys.map((b) => b.buoy_id), now), reportId: null, source: "new" });
  const { doc, dispatch, undo, redo, reset, canUndo, canRedo } = useReportEditor(() => opened.doc);
  const saving = useSavedReport({ doc, reset, replace: (next) => dispatch({ type: "replace", document: next }), start: opened, layouts, onLayoutsChanged, userId });
  const { content, failed, retry, loading, column, editPages, printPages } = useReportContent(doc, now, buoys);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Picking a block on the page folds the library to an icon strip; any strip key opens it again (RP2).
  const [libraryOpen, setLibraryOpen] = useState(true);
  const pickOnPage = (id: string | null) => { setSelectedId(id); setLibraryOpen(id === null); };
  const selected = doc.blocks.find((b) => b.id === selectedId) ?? null;
  const mismatch = periodMismatch(doc.title, doc.variables.range);
  const { area: dropArea, pointer: drag } = useBlockDrag(dispatch, setSelectedId);
  const [reportsOpen, setReportsOpen] = useState(false);
  const [savingAs, setSavingAs] = useState(false);
  const { menuItems, download, printing } = useReportActions({ content, printPages, columns, canDownload, loading, onCreated });
  const more: ActionMenuItem[] = [
    { label: "Saved reports", icon: "reports", onSelect: () => setReportsOpen(true) },
    ...(canEdit && saving.saved ? [{ label: "Save as…", icon: "document" as const, onSelect: () => setSavingAs(true) }] : []),
    ...menuItems,
  ];
  const tools = (
    <>
      <Key iconOnly icon="undo" aria-label="Undo" title="Undo (⌘Z)" disabled={!canUndo} onClick={undo} />
      <Key iconOnly icon="redo" aria-label="Redo" title="Redo (⇧⌘Z)" disabled={!canRedo} onClick={redo} />
      <ActionMenu label="More report actions" items={more} />
    </>
  );
  // Save asks for a name the first time; after that it writes to the open report.
  const actions = (
    <>
      {canEdit && <Key disabled={Boolean(saving.saved) && (!saving.dirty || saving.saving)} onClick={saving.saved ? saving.save : () => setSavingAs(true)}>
        {saving.saving ? "Saving…" : "Save"}</Key>}
      {download}
      {printing}
    </>
  );
  const openLayout = (next: ReportDocument, id: string | null) => { saving.open(next, id); setSelectedId(null); };
  const title = (
    <>
      <input className="sc-report-bar__name" aria-label="Report title" value={doc.title} maxLength={80}
        onChange={(e) => dispatch({ type: "setTitle", title: e.target.value })} />
      {canEdit && <SaveState saved={Boolean(saving.saved)} dirty={saving.dirty} />}
    </>
  );

  return (
    <div className={`sc-report-builder${canEdit && selected && !libraryOpen ? " is-library-folded" : ""}`}>
      <ReportToolbar title={title} buoys={buoys} variables={doc.variables} onVariables={(variables) => dispatch({ type: "setVariables", variables })}
        page={doc.page} onPage={(page) => dispatch({ type: "setPage", page })} tools={tools} actions={actions} />
      <aside className="sc-report-side sc-report-side--left" aria-label="Report library">
        <LibraryPanel footer={recent} collapsed={canEdit && Boolean(selected) && !libraryOpen} onExpand={() => setLibraryOpen(true)} tabs={[
          { id: "blocks", label: "Blocks", icon: "layout", content: <BlocksTab canEdit={canEdit} drag={drag} onAdd={(block) => {
            dispatch({ type: "add", block, after: selected?.id ?? null });
            setSelectedId(block.id);
          }} /> },
          { id: "outline", label: "Outline", icon: "table", content: <OutlineTab blocks={doc.blocks} selectedId={selected?.id ?? null} canEdit={canEdit} onSelect={setSelectedId} dispatch={dispatch} /> },
          { id: "templates", label: "Templates", icon: "document", content: <TemplatesTab doc={doc} layouts={layouts} canEdit={canEdit} isAdmin={isAdmin}
            customized={isCustomized(doc, layouts)} saved={saving.saved} dirty={saving.dirty} onUse={(next) => openLayout(next, null)} onLayoutsChanged={onLayoutsChanged} /> },
        ]} />
      </aside>
      <div className="sc-report-stage">
        {/* A title that names a period the range does not cover is flagged, not renamed (P2-55). */}
        {mismatch && <Banner tone="caution">{mismatch}</Banner>}
        {failed && (
          <Banner tone="failed" action={<button type="button" className="sc-link" onClick={retry}>Try again</button>}>Some of this report&apos;s data did not load.</Banner>
        )}
        <ReportPreview content={content} pages={editPages} selectedId={selected?.id ?? null} onSelect={pickOnPage} canEdit={canEdit} dispatch={dispatch} drag={drag} dropArea={dropArea} />
        <MeasureColumn content={content} columnRef={column} />
      </div>
      {savingAs && <SaveAsDialog suggested={saving.saved ? `${saving.saved.name} copy` : doc.title} onClose={() => setSavingAs(false)} onSaveAs={saving.saveAs} />}
      {reportsOpen && <SavedReportsDialog layouts={layouts} openId={saving.reportId} canEdit={canEdit} dirty={saving.dirty} onClose={() => setReportsOpen(false)}
        onOpen={(report) => { openLayout(report.doc, report.id); setReportsOpen(false); }} onLayoutsChanged={onLayoutsChanged} />}
      <aside className="sc-report-side sc-report-side--right" aria-label="Block options">
        {!canEdit ? <p className="sc-help">View only: change the buoys, dates and page above to preview, print and download. Editing blocks needs the member role.</p>
          : selected ? <Inspector block={selected} report={doc.variables} buoys={buoys} columns={columns} dispatch={dispatch} />
            : <p className="sc-help">Click a block in the preview to change what it shows.</p>}
      </aside>
    </div>
  );
}
