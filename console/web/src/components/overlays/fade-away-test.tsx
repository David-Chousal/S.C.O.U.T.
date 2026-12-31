import { act, render, screen } from "@testing-library/react";
import { createPortal } from "react-dom";
import { StrictMode, useRef } from "react";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { FadeAway } from "./fade-away";

let finish: () => void;
const picture = () => document.querySelector<HTMLElement>(".is-leaving");

function Box({ open }: { open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  return open ? <FadeAway of={ref}>{createPortal(<div ref={ref} id="box" role="dialog"><button type="button">Go</button></div>, document.body)}</FadeAway> : null;
}

beforeEach(() => {
  const finished = new Promise<void>((resolve) => { finish = resolve; });
  Object.assign(HTMLElement.prototype, { getAnimations: () => [{ finished }] });
});
afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, "getAnimations");
  picture()?.remove();
});

describe("FadeAway", () => {
  test("leaves an inert picture that nothing can find, until its fade ends", async () => {
    const { rerender } = render(<Box open />);
    await act(async () => rerender(<Box open={false} />));
    expect(picture()?.getAttribute("aria-hidden")).toBe("true");
    expect(picture()?.inert).toBe(true);
    expect(document.querySelector('#box, [role="dialog"]')).toBeNull();
    await act(async () => finish());
    expect(picture()).toBeNull();
  });

  test("leaves one when the parent removes the whole dialog", async () => {
    const { unmount } = render(<Box open />);
    await act(async () => unmount());
    expect(picture()).not.toBeNull();
  });

  test("leaves nothing while it is open, though StrictMode runs effects twice", async () => {
    await act(async () => { render(<StrictMode><Box open /></StrictMode>); });
    expect(screen.getByRole("dialog").isConnected).toBe(true);
    expect(picture()).toBeNull();
  });

  test("leaves nothing in a browser that cannot animate it", async () => {
    Reflect.deleteProperty(HTMLElement.prototype, "getAnimations");
    const { unmount } = render(<Box open />);
    await act(async () => unmount());
    expect(picture()).toBeNull();
  });
});
