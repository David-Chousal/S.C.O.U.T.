import { describe, expect, test, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { announceDataChanged } from "./data-changed";
import { useApi } from "./use-api";

function Shows({ read }: { read: () => Promise<string> }) {
  const { data } = useApi(read);
  return <p>{data ?? "loading"}</p>;
}

function Status({ read }: { read: () => Promise<string> }) {
  const { data, error, updatedAt, reload } = useApi(read);
  return <><p>{data ?? "loading"}</p><p>{error || "ok"}</p><p>{typeof updatedAt === "number" ? "updated" : "never"}</p><button onClick={reload}>again</button></>;
}

describe("useApi", () => {
  test("keeps the last data when a refresh fails, and says why", async () => {
    const read = vi.fn().mockResolvedValueOnce("2 a day").mockRejectedValueOnce(new Error("Can't reach the console."));
    render(<Status read={read} />);
    expect(await screen.findByText("2 a day")).toBeDefined();
    await act(async () => screen.getByText("again").click());
    expect(await screen.findByText("Can't reach the console.")).toBeDefined();
    expect(screen.getByText("2 a day")).toBeDefined();
  });

  test("records when data last arrived", async () => {
    render(<Status read={() => Promise.resolve("ok data")} />);
    expect(await screen.findByText("updated")).toBeDefined();
  });

  test("reloads when a change is announced elsewhere on the page", async () => {
    const read = vi.fn().mockResolvedValueOnce("2 a day").mockResolvedValueOnce("1 a day");
    render(<Shows read={read} />);
    expect(await screen.findByText("2 a day")).toBeDefined();
    await act(async () => announceDataChanged());
    expect(await screen.findByText("1 a day")).toBeDefined();
    expect(read).toHaveBeenCalledTimes(2);
  });
});
