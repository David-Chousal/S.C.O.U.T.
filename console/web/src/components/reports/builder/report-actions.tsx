"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useToast } from "@/components/feedback/toaster";
import type { ActionMenuItem } from "@/components/overlays/action-menu";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { ReportDocument } from "@/lib/report/document";
import type { Page } from "@/lib/report/paginate";
import { resolveRange } from "@/lib/report/variables";
import { PrintRoot } from "./print-root";
import type { PageContent } from "./report-pages";

interface ReportActionsOptions {
  content: PageContent;
  printPages: Page[];
  /** Variables the Worker allows (REPORT_COLUMNS). */
  columns: string[];
  canDownload: boolean;
  loading: boolean;
  onCreated: (link: string) => void;
}

/** Every variable any visible block shows, in the Worker's order: what the CSV holds. */
export const csvColumns = (doc: ReportDocument, columns: string[]) =>
  columns.filter((c) => doc.blocks.some((b) => !b.hidden && "variables" in b.options && b.options.variables.includes(c)));

const reason = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback);

interface ReportOutputs {
  /** CSV (stored in R2, so members and admins only) and Print, for the toolbar's menu. */
  menuItems: ActionMenuItem[];
  /** The toolbar's main key. */
  download: ReactNode;
  /** The pages being printed, while they are. */
  printing: ReactNode;
}

/** The ways a report leaves the page: CSV, Print and Download PDF. */
export function useReportActions({ content, printPages, columns, canDownload, loading, onCreated }: ReportActionsOptions): ReportOutputs {
  const { show } = useToast();
  const { doc, ctx } = content;
  const [busy, setBusy] = useState<"csv" | "pdf" | "print" | null>(null);
  const range = resolveRange(doc.variables.range, ctx.now, doc.variables.zone);
  const csv = csvColumns(doc, columns);
  const noBuoys = doc.variables.buoys.length === 0;
  // Print and PDF draw whatever visible blocks there are, including ones with their own buoys.
  const nothing = doc.blocks.every((b) => b.hidden);
  const donePrinting = useCallback(() => setBusy(null), []);

  async function run(kind: "csv" | "pdf", work: () => Promise<void>, failTitle: string, fallback: string) {
    setBusy(kind);
    try {
      await work();
    } catch (failure) {
      show({ tone: "failed", title: failTitle, detail: reason(failure, fallback) });
    } finally {
      setBusy(null);
    }
  }
  const downloadCsv = () => run("csv", async () => {
    show({ tone: "neutral", title: "Making the CSV…" });
    const made = await api.createReport({ buoys: doc.variables.buoys, from: range.from, to: range.to, columns: csv });
    show({ tone: "ok", title: `Report ready: ${made.rows.toLocaleString("en-US")} readings`, detail: "The download link works for an hour." });
    onCreated(made.link);
  }, "No report", "The console did not answer.");
  const downloadPdfFile = () => run("pdf", async () => {
    // Loaded on the first press only, so the page itself never carries the PDF library.
    const { downloadPdf, pdfFileName } = await import("../pdf/download");
    const fileName = pdfFileName(doc.title, range.from, range.to);
    await downloadPdf(content, printPages, fileName);
    show({ tone: "ok", title: "PDF saved", detail: fileName });
  }, "No PDF", "The PDF could not be made in this browser.");

  return {
    menuItems: [
      ...(canDownload ? [{ label: "Download CSV", icon: "data" as const, disabled: noBuoys || csv.length === 0 || busy !== null, onSelect: downloadCsv }] : []),
      { label: "Print", icon: "reports", disabled: nothing || loading || busy !== null, onSelect: () => setBusy("print") },
    ],
    download: <Key variant="primary" icon="export" disabled={nothing || loading || busy !== null}
      title={loading ? "Waiting for readings to load" : undefined} onClick={downloadPdfFile}>{busy === "pdf" ? "Making PDF…" : "Download PDF"}</Key>,
    printing: busy === "print" && <PrintRoot content={content} pages={printPages} onDone={donePrinting} />,
  };
}
