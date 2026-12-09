import { describe, expect, test } from "vitest";
import { render } from "@testing-library/react";
import { Banner } from "./banner";

const iconOf = (container: HTMLElement) => container.querySelector("[data-icon]")?.getAttribute("data-icon");

describe("Banner", () => {
  test("each tone has its own icon", () => {
    const icons = (["failed", "caution", "info", "ok"] as const).map((tone) => iconOf(render(<Banner tone={tone}>x</Banner>).container));
    expect(icons).toEqual(["failed", "warning", "info", "check"]);
  });

  test("an explicit icon still wins", () => {
    expect(iconOf(render(<Banner tone="failed" icon="close">x</Banner>).container)).toBe("close");
  });
});
