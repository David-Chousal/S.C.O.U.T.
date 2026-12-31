import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { Buoy } from "@/lib/api/types";
import { createBlock, createDocument } from "@/lib/report/document";
import type { SavedLayout } from "@/lib/report/saved";
import { ReportBuilder } from "./report-builder";

const NOW = Date.parse("2026-10-31T12:00:00Z");
const VARS = { buoys: [1], range: { preset: "7d" as const, from: "", to: "" }, zone: "utc" as const };
const TEAM: SavedLayout = { id: "tpl", kind: "template", name: "Field days", shared: true, mine: false, is_default: false, author: "Ana",
  updated_at: 0, doc: createDocument(VARS, [createBlock("divider", "d")], "Field days") };
const REPORT: SavedLayout = { ...TEAM, id: "rep", kind: "report", name: "October", doc: createDocument(VARS, [createBlock("buoyHealth", "h")], "October") };

beforeEach(() => vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }));
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function renderBuilder({ canEdit = true, isAdmin = false, layouts = [TEAM, REPORT] } = {}) {
  vi.spyOn(api, "readingsBetween").mockResolvedValue({ readings: [] });
  const changed = vi.fn();
  render(<Toaster><ReportBuilder buoys={[{ buoy_id: 1, label: "Reef north" } as Buoy]} columns={["temp_c"]} canDownload={canEdit} canEdit={canEdit}
    now={NOW} onCreated={vi.fn()} recent={null} layouts={layouts} onLayoutsChanged={changed} isAdmin={isAdmin} /></Toaster>);
  return changed;
}
const pageOrder = () => within(screen.getByLabelText("Report preview")).queryAllByRole("group").map((g) => g.getAttribute("aria-label"));
const more = () => userEvent.click(screen.getByRole("button", { name: "More report actions" }));
const reports = async () => { await more(); await userEvent.click(screen.getByRole("menuitem", { name: "Saved reports" })); };
const row = (name: string) => screen.getByText(name).closest(".sc-lib__item") as HTMLElement;
const tab = () => userEvent.click(screen.getByRole("tab", { name: "Templates" }));
const use = (name: string) => userEvent.click(screen.getByRole("button", { name: `Use ${name}` }));
const STATUS = ["Title block", "Key figures block", "Buoy health block"];
const PLAIN = ["Title block", "Summary table block", "Readings table block"];

describe("Templates", () => {
  test("sit in a tab beside Outline, not in the ⋯ menu", async () => {
    renderBuilder();
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Blocks", "Outline", "Templates"]);
    await more();
    expect(screen.queryByRole("menuitem", { name: "Templates" })).toBeNull();
  });

  test("lists the five built-ins and the team's templates, but no saved reports", async () => {
    renderBuilder();
    await tab();
    for (const name of ["Weekly field summary", "Reef heat stress brief", "Data appendix", "One-page status", "Blank", "Field days"]) expect(screen.getByRole("button", { name: `Use ${name}` })).toBeDefined();
    expect(screen.queryByText("October")).toBeNull();
  });

  test("a click on an untouched report uses the template at once and marks it current", async () => {
    renderBuilder();
    await tab();
    await use("One-page status");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(pageOrder()).toEqual(STATUS);
    expect(screen.getByRole("button", { name: "Use One-page status" }).closest("[aria-current]")).not.toBeNull();
  });

  test("one template replaces another without asking, even after the dates change", async () => {
    renderBuilder();
    await tab();
    await use("One-page status");
    await userEvent.click(screen.getByRole("button", { name: "Report settings" }));
    await userEvent.click(screen.getByRole("button", { name: "Date range" }));
    await userEvent.click(screen.getByRole("option", { name: "Last 30 days" }));
    await use("Data appendix");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(pageOrder()).toEqual(PLAIN);
  });

  test("a customized report asks first; Keep editing leaves it alone", async () => {
    renderBuilder();
    await userEvent.type(screen.getAllByLabelText("Report title")[0], " edited");
    await tab();
    await use("One-page status");
    expect(screen.getByRole("dialog", { name: "Replace this report?" })).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(pageOrder()).toEqual(PLAIN);
  });

  test("confirming replaces a customized report, and undo brings it back", async () => {
    renderBuilder();
    await userEvent.type(screen.getAllByLabelText("Report title")[0], " edited");
    await tab();
    await use("One-page status");
    await userEvent.click(screen.getByRole("button", { name: "Use template" }));
    expect(pageOrder()).toEqual(STATUS);
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(pageOrder()).toEqual(PLAIN);
  });

  test("a saved report asks first even with nothing unsaved", async () => {
    renderBuilder();
    await reports();
    await userEvent.click(within(row("October")).getByRole("button", { name: "Open" }));
    await tab();
    await use("One-page status");
    expect(within(screen.getByRole("dialog")).getByText(/“October” stays saved/)).toBeDefined();
  });

  test("a template whose name says weekly, used over 30 days, shows a warning (P2-55)", async () => {
    renderBuilder();
    await tab();
    await use("Weekly field summary");
    expect(screen.queryByText(/The title says weekly/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Report settings" }));
    await userEvent.click(screen.getByRole("button", { name: "Date range" }));
    await userEvent.click(screen.getByRole("option", { name: "Last 30 days" }));
    expect(screen.getByText("The title says weekly, but this report covers the last 30 days.")).toBeDefined();
  });

  test("an admin makes a team template the default from its ⋯ menu", async () => {
    const set = vi.spyOn(api, "setDefaultTemplate").mockResolvedValue({ ok: true });
    renderBuilder({ isAdmin: true });
    await tab();
    await userEvent.click(screen.getByRole("button", { name: "Field days actions" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Make default" }));
    expect(set).toHaveBeenCalledWith("tpl", true);
  });

  test("a member can delete a team template after confirming, but not make it the default", async () => {
    const remove = vi.spyOn(api, "deleteReportLayout").mockResolvedValue({ ok: true });
    renderBuilder();
    await tab();
    await userEvent.click(screen.getByRole("button", { name: "Field days actions" }));
    expect(screen.queryByRole("menuitem", { name: "Make default" })).toBeNull();
    await userEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(remove).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Delete template" }));
    expect(remove).toHaveBeenCalledWith("tpl");
  });

  test("a guest can use a template but not manage one", async () => {
    renderBuilder({ canEdit: false });
    await tab();
    expect(screen.queryByRole("button", { name: "Field days actions" })).toBeNull();
    await use("One-page status");
    expect(pageOrder()).toEqual(STATUS);
  });
});

describe("Saving", () => {
  test("the first Save asks for a name and shares the report with the team by default", async () => {
    const create = vi.spyOn(api, "createReportLayout").mockResolvedValue({ id: "new1" });
    const changed = renderBuilder();
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    const name = screen.getByRole("textbox", { name: /Name/ });
    await userEvent.clear(name);
    await userEvent.type(name, "Weekly");
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create.mock.calls[0][0]).toMatchObject({ kind: "report", name: "Weekly", shared: true });
    expect(changed).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("a saved report is copied from the menu's Save as", async () => {
    renderBuilder();
    await reports();
    await userEvent.click(within(row("October")).getByRole("button", { name: "Open" }));
    await more();
    await userEvent.click(screen.getByRole("menuitem", { name: "Save as…" }));
    expect((screen.getByRole("textbox", { name: /Name/ }) as HTMLInputElement).value).toBe("October copy");
  });

  test("opening a saved report shows it, marks it saved, and cannot be undone into another report", async () => {
    renderBuilder();
    await reports();
    await userEvent.click(within(row("October")).getByRole("button", { name: "Open" }));
    expect(pageOrder()).toEqual(["Buoy health block"]);
    expect(screen.getByText("Saved")).toBeDefined();
    expect((screen.getByRole("button", { name: "Undo" }) as HTMLButtonElement).disabled).toBe(true);
  });

  test("Save waits for the one before it, so two saves cannot land out of order", async () => {
    let finish: () => void = () => undefined;
    const save = vi.spyOn(api, "saveReportLayout").mockImplementation(() => new Promise((resolve) => { finish = () => resolve({ ok: true }); }));
    renderBuilder();
    await reports();
    await userEvent.click(within(row("October")).getByRole("button", { name: "Open" }));
    await userEvent.type(screen.getAllByLabelText("Report title")[0], "!");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect((screen.getByRole("button", { name: "Saving…" }) as HTMLButtonElement).disabled).toBe(true);
    finish();
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toBeDefined());
    expect(save).toHaveBeenCalledTimes(1);
  });

  test("an untouched new report keeps no draft", async () => {
    const stored = vi.fn();
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: stored, removeItem: () => undefined });
    renderBuilder();
    await waitFor(() => expect(pageOrder().length).toBeGreaterThan(0));
    expect(stored).not.toHaveBeenCalled();
  });

  test("guests can open saved reports but see no Save or Use-to-edit controls", async () => {
    renderBuilder({ canEdit: false });
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    await reports();
    expect(within(row("October")).getByRole("button", { name: "Open" })).toBeDefined();
    expect(within(row("October")).queryByRole("button", { name: /Delete/ })).toBeNull();
  });
});
