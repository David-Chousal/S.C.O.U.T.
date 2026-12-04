import { describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Toaster } from "@/components/feedback/toaster";
import { Key } from "@/components/ui/key";
import { lockReason } from "./session";

describe("lockReason", () => {
  test("is empty when the role may act", () => {
    expect(lockReason("member", "settings.write")).toBeUndefined();
    expect(lockReason("admin", "buoys.add")).toBeUndefined();
  });

  test("tells a guest they can look but not change, and who to ask", () => {
    expect(lockReason("guest", "settings.write")).toBe("Guests can look but not change anything. Ask a team member for access.");
  });

  test("tells a member which role it needs", () => {
    expect(lockReason("member", "buoys.add")).toBe("This needs the admin role. Ask an admin.");
  });
});

describe("a locked key", () => {
  test("looks and focuses like any key, and explains instead of acting", () => {
    const act = vi.fn();
    render(<Toaster><Key locked="Guests can look but not change anything. Ask a team member for access." onClick={act}>Add buoy</Key></Toaster>);
    const key = screen.getByRole("button", { name: "Add buoy" }) as HTMLButtonElement;
    expect(key.disabled).toBe(false);
    expect(key.getAttribute("aria-disabled")).toBeNull();
    fireEvent.click(key);
    expect(act).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toContain("Ask a team member for access.");
  });
});
