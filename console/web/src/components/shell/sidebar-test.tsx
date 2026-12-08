import { describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Sidebar } from "./sidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/team/",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("Sidebar", () => {
  test("groups the destinations into Monitor, Produce and Manage, then Help in its own Support section", () => {
    render(<Sidebar onToggleFred={() => {}} />);
    const main = screen.getByRole("navigation", { name: "Main" });
    const groups = [...main.querySelectorAll(".sc-nav__group")].map((group) => ({
      heading: group.querySelector(".sc-nav__heading")?.textContent,
      items: [...group.querySelectorAll("a, button")].map((el) => el.querySelector(".sc-nav__label")?.textContent),
    }));
    expect(groups).toEqual([
      { heading: "Monitor", items: ["Dashboard", "Fleet", "Stations", "Readings", "Activity"] },
      { heading: "Produce", items: ["Reports", "Fred"] },
      { heading: "Manage", items: ["Team", "Settings", "Developer"] },
      { heading: "Support", items: ["Help"] },
    ]);
    // The foot holds only the collapse key, so the rail's two icons never crowd each other.
    expect(within(main).getByRole("link", { name: /Help/ }).closest(".sc-nav__foot")).toBeNull();
  });

  test("marks the current page, trailing slash or not", () => {
    render(<Sidebar />);
    const current = screen.getByRole("navigation", { name: "Main" }).querySelector('[aria-current="page"]');
    expect(current?.textContent).toContain("Team");
  });

  test("Fred is a toggle that shows when it is open", () => {
    const toggle = vi.fn();
    render(<Sidebar onToggleFred={toggle} fredOpen />);
    const fred = within(screen.getByRole("navigation", { name: "Main" })).getByRole("button", { name: /Fred/ });
    expect(fred.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(fred);
    expect(toggle).toHaveBeenCalledOnce();
  });
});

describe("phone bottom bar", () => {
  test("More holds the pages and tools the bar has no room for", async () => {
    render(<Sidebar onToggleFred={() => {}} />);
    fireEvent.click(within(screen.getByRole("navigation", { name: "Main, compact" })).getByRole("button", { name: "More" }));
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Stations", "Reports", "Team", "Settings", "Developer", "Ask Fred", "Help"]);
  });

  test("holds Dashboard, Fleet, Readings, Activity and More", () => {
    render(<Sidebar onToggleFred={() => {}} />);
    const compact = screen.getByRole("navigation", { name: "Main, compact" });
    const names = [...compact.querySelectorAll(":scope > a, :scope > * > button, :scope > button")].map((el) => el.textContent?.trim());
    expect(names).toEqual(["Dashboard", "Fleet", "Readings", "Activity", "More"]);
  });
});
