import { render } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { createBlock } from "@/lib/report/document";
import { TemplateThumb } from "./template-thumb";

describe("TemplateThumb (RP5)", () => {
  test("draws one mark per block, in order, as a picture with no text to read out", () => {
    const { container } = render(<TemplateThumb blocks={[createBlock("title"), createBlock("keyFigures"), createBlock("timeSeries")]} />);
    const marks = [...container.querySelectorAll("[data-kind]")].map((m) => m.getAttribute("data-kind"));
    expect(marks).toEqual(["title", "keyFigures", "timeSeries"]);
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  test("stops at the first page: blocks past a page break are not drawn", () => {
    const { container } = render(<TemplateThumb blocks={[createBlock("title"), createBlock("pageBreak"), createBlock("text")]} />);
    expect([...container.querySelectorAll("[data-kind]")].map((m) => m.getAttribute("data-kind"))).toEqual(["title"]);
  });
});
