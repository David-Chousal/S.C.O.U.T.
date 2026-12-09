import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PagedRows } from "./paged-table";

const NUMBERS = Array.from({ length: 45 }, (_, i) => i + 1);

function List({ resetKey = "" }: { resetKey?: string }) {
  return (
    <PagedRows rows={NUMBERS} noun="numbers" resetKey={resetKey}>
      {(page) => <table><tbody>{page.map((n) => <tr key={n}><td>{n}</td></tr>)}</tbody></table>}
    </PagedRows>
  );
}

describe("PagedRows", () => {
  test("shows the first 20 rows and says how many there are", () => {
    render(<List />);
    expect(screen.getAllByRole("row")).toHaveLength(20);
    expect(screen.getByText("1–20 of 45 numbers")).toBeDefined();
  });

  test("a new reset key, such as a new sort, returns to the first page", async () => {
    const { rerender } = render(<List resetKey="a" />);
    await userEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(screen.getByText("41–45 of 45 numbers")).toBeDefined();
    rerender(<List resetKey="b" />);
    expect(screen.getByText("1–20 of 45 numbers")).toBeDefined();
  });

  test("an empty table says so instead of a range", () => {
    render(<PagedRows rows={[]} noun="numbers">{() => <table />}</PagedRows>);
    expect(screen.getByText("No numbers")).toBeDefined();
  });
});
