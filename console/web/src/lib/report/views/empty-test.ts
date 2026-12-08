import { describe, expect, test } from "vitest";
import { collapseEmpty, emptyForPrint } from "./empty";
import type { BlockView } from "./types";

const section = (status: "ready" | "empty") => ({ heading: "SCOUT-01", note: "", status, message: status === "empty" ? "No readings in this range." : "", body: null });

describe("emptyForPrint", () => {
  test("a text block with nothing in it is left out of Print and PDF", () => {
    expect(emptyForPrint({ kind: "text", style: "body", paragraphs: [] } as BlockView)).toBe(true);
    expect(emptyForPrint({ kind: "text", style: "body", paragraphs: ["Fieldwork went well."] } as BlockView)).toBe(false);
  });

  test("a data block where every buoy has no readings is left out", () => {
    expect(emptyForPrint({ kind: "keyFigures", sections: [section("empty"), section("empty")] } as unknown as BlockView)).toBe(true);
    expect(emptyForPrint({ kind: "keyFigures", sections: [section("empty"), section("ready")] } as unknown as BlockView)).toBe(false);
  });

  test("titles and markers always print", () => {
    expect(emptyForPrint({ kind: "title", title: "T", subtitle: "", lines: [] } as BlockView)).toBe(false);
    expect(emptyForPrint(undefined)).toBe(false);
  });
});

describe("collapseEmpty (RP3)", () => {
  test("a block where every buoy is empty says so once, naming the buoys", () => {
    const view = { kind: "keyFigures", sections: [section("empty"), { ...section("empty"), heading: "SCOUT-02" }] } as unknown as BlockView;
    const out = collapseEmpty(view) as unknown as { sections: { heading: string; message: string }[] };
    expect(out.sections).toHaveLength(1);
    expect(out.sections[0].heading).toBe("SCOUT-01, SCOUT-02");
    expect(out.sections[0].message).toBe("No readings in this range. Widen the dates under Report settings.");
  });

  test("a block with any data keeps every buoy's section", () => {
    const view = { kind: "keyFigures", sections: [section("empty"), section("ready")] } as unknown as BlockView;
    expect(collapseEmpty(view)).toBe(view);
  });
});
