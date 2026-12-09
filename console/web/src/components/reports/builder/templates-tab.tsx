"use client";

import { useState, type ReactNode } from "react";
import { useToast } from "@/components/feedback/toaster";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import { BLOCK_INFO, type Block, type ReportDocument } from "@/lib/report/document";
import type { SavedLayout } from "@/lib/report/saved";
import { BUILT_IN_TEMPLATES, builtInDocument, fromTemplate } from "@/lib/report/templates";
import type { ReportVariables } from "@/lib/report/variables";
import { TemplateThumb } from "./template-thumb";

interface TemplatesTabProps {
  layouts: SavedLayout[];
  variables: ReportVariables;
  canEdit: boolean;
  isAdmin: boolean;
  /** True when the current report has changes that replacing it would lose. */
  dirty: boolean;
  onOpen: (doc: ReportDocument, reportId: string | null) => void;
  onLayoutsChanged: () => void;
}

interface Choice { label: string; doc: ReportDocument; reportId: string | null }

function Row({ name, detail, active = false, children }: { name: string; detail: string; active?: boolean; children: ReactNode }) {
  return (
    <div className={`sc-lib__item sc-lib__item--pick${active ? " is-active" : ""}`} aria-current={active ? "true" : undefined}>
      <span className="sc-lib__text"><strong>{name}</strong><span className="sc-lib__desc">{active ? "In use · " : ""}{detail}</span></span>
      <span className="sc-row sc-rb-row-keys">{children}</span>
    </div>
  );
}

/** A template as a card: its first page drawn small above its name, in a two-column grid (audit 1, RP5). */
function Card({ name, detail, blocks, active = false, onPreview, children }: { name: string; detail: string; blocks: readonly Block[]; active?: boolean; onPreview: () => void; children: ReactNode }) {
  return (
    <div className={`sc-rb-tcard${active ? " is-active" : ""}`} aria-current={active ? "true" : undefined}>
      <TemplateThumb blocks={blocks} />
      <strong className="sc-rb-tcard__name">{name}</strong>
      <span className="sc-lib__desc">{active ? "In use · " : ""}{detail}</span>
      {/* The keys sit on the card's bottom edge, level across the row, whatever the text above. */}
      <span className="sc-row sc-rb-tcard__keys"><Key size="sm" onClick={onPreview}>Preview</Key>{children}</span>
    </div>
  );
}

interface Preview { name: string; detail: string; blocks: readonly Block[]; choice: Choice }

/** One template larger, with the blocks it holds in order, before using it. */
function TemplatePreview({ preview, onBack, onUse }: { preview: Preview; onBack: () => void; onUse: () => void }) {
  return (
    <section className="sc-rb-tpreview" aria-label={`Preview of ${preview.name}`}>
      <TemplateThumb blocks={preview.blocks} />
      <div className="sc-rb-tpreview__about">
        <h3 className="sc-rb-tpreview__name">{preview.name}</h3>
        <p className="sc-help">{preview.detail}</p>
        <span className="sc-help">What it holds</span>
        <ol className="sc-rb-tpreview__blocks">{preview.blocks.map((b) => <li key={b.id}>{BLOCK_INFO[b.kind].label}</li>)}</ol>
        <span className="sc-row">
          <Key size="sm" onClick={onBack}>Back to templates</Key>
          <Key size="sm" variant="primary" onClick={onUse}>Use this template</Key>
        </span>
      </div>
    </section>
  );
}

const owner = (l: SavedLayout) => `${l.shared ? "Team" : "Only you"}${l.author ? ` · ${l.author}` : ""}${l.is_default ? " · default for new reports" : ""}`;

/** Saved reports to open, then templates to start from: the five built-ins, then the team's and your own. */
export function TemplatesTab({ layouts, variables, canEdit, isAdmin, dirty, onOpen, onLayoutsChanged }: TemplatesTabProps) {
  const { show } = useToast();
  const [pending, setPending] = useState<Choice | null>(null);
  // The template or report last opened here is marked "In use" (audit 2, P2-57).
  const [inUse, setInUse] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const open = (choice: Choice) => { setInUse(choice.label); onOpen(choice.doc, choice.reportId); };
  const choose = (choice: Choice) => (dirty ? setPending(choice) : open(choice));
  const reports = layouts.filter((l) => l.kind === "report");
  const templates = layouts.filter((l) => l.kind === "template");
  const act = async (work: () => Promise<unknown>, done: string) => {
    try {
      await work();
      onLayoutsChanged();
      show({ tone: "ok", title: done });
    } catch (failure) {
      show({ tone: "failed", title: "That did not work", detail: failure instanceof Error ? failure.message : undefined });
    }
  };

  return (
    <div className="sc-rb-templates">
      {preview && !pending && <TemplatePreview preview={preview} onBack={() => setPreview(null)} onUse={() => { choose(preview.choice); }} />}
      {/* Asked here, in place, rather than in a second dialog over the Templates one. */}
      {pending && (
        <section className="sc-rb-confirm" role="group" aria-label="Replace this report?">
          <strong>Replace this report?</strong>
          <p className="sc-help">The report on the page has changes that are not saved. {pending.reportId
            ? `Opening “${pending.label}” replaces it, and the changes are lost.`
            : `Starting from “${pending.label}” replaces its layout; undo brings it back.`}</p>
          <span className="sc-row">
            <Key size="sm" onClick={() => setPending(null)}>Keep editing</Key>
            <Key size="sm" variant="primary" onClick={() => { open(pending); setPending(null); }}>Replace</Key>
          </span>
        </section>
      )}
      {!preview && (<>
      <h3 className="sc-label">Saved reports</h3>
      {reports.length === 0 && <p className="sc-help">None yet. Save this one from the toolbar.</p>}
      {reports.map((l) => (
        <Row key={l.id} name={l.name} detail={owner(l)} active={inUse === l.name}>
          <Key size="sm" onClick={() => choose({ label: l.name, doc: l.doc, reportId: l.id })}>Open</Key>
          {canEdit && <Key size="sm" variant="danger" iconOnly icon="trash" aria-label={`Delete ${l.name}`} onClick={() => act(() => api.deleteReportLayout(l.id), `Deleted “${l.name}”`)} />}
        </Row>
      ))}
      <h3 className="sc-label">Templates</h3>
      <div className="sc-rb-tgrid">
      {BUILT_IN_TEMPLATES.map((t) => (
        <Card key={t.id} name={t.name} detail={t.description} blocks={t.blocks()} active={inUse === t.name}
          onPreview={() => setPreview({ name: t.name, detail: t.description, blocks: t.blocks(), choice: { label: t.name, doc: builtInDocument(t, variables), reportId: null } })}>
          <Key size="sm" onClick={() => choose({ label: t.name, doc: builtInDocument(t, variables), reportId: null })}>Use</Key>
        </Card>
      ))}
      {templates.map((l) => (
        <Card key={l.id} name={l.name} detail={owner(l)} blocks={l.doc.blocks} active={inUse === l.name}
          onPreview={() => setPreview({ name: l.name, detail: owner(l), blocks: l.doc.blocks, choice: { label: l.name, doc: fromTemplate(l.doc, variables), reportId: null } })}>
          <Key size="sm" onClick={() => choose({ label: l.name, doc: fromTemplate(l.doc, variables), reportId: null })}>Use</Key>
          {isAdmin && l.shared && (
            <Key size="sm" aria-pressed={l.is_default} onClick={() => act(() => api.setDefaultTemplate(l.id, !l.is_default),
              l.is_default ? "No default template now" : `“${l.name}” starts new reports`)}>{l.is_default ? "Default" : "Make default"}</Key>
          )}
          {canEdit && <Key size="sm" variant="danger" iconOnly icon="trash" aria-label={`Delete ${l.name}`} onClick={() => act(() => api.deleteReportLayout(l.id), `Deleted “${l.name}”`)} />}
        </Card>
      ))}
      </div>
      </>)}
    </div>
  );
}
