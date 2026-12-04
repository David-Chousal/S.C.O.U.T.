import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmptyRange } from "./empty-range";

const HEARD = Date.UTC(2026, 10, 18, 21, 3);
const buoy = { clock_lost: 0, reported_at: HEARD, last_seen_at: HEARD };

describe("EmptyRange", () => {
  test("says when the last reading was and offers all history", () => {
    render(<EmptyRange what="readings" phrase="last 7 days" allHistory={false} buoys={[buoy]} now={HEARD + 15 * 86400000} />);
    expect(screen.getByText(/No readings in the last 7 days\. Last reading Wed 18 Nov, 21:03 UTC\./)).toBeDefined();
    expect(screen.getByRole("link", { name: "Show all history" }).getAttribute("href")).toBe("?range=all");
  });

  test("with all history and nothing at all, it says none has arrived yet", () => {
    render(<EmptyRange what="readings" phrase="all history" allHistory buoys={[{ clock_lost: 0, reported_at: null, last_seen_at: null }]} now={HEARD} />);
    expect(screen.getByText("No readings have arrived yet.")).toBeDefined();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
