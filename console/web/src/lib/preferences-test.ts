import { afterEach, describe, expect, test } from "vitest";
import { applyDisplay, applyTheme, DEFAULT_PREFERENCES, isSignedOutPath, parsePreferences, startPath, THEME_BOOT_SCRIPT } from "./preferences";

describe("preferences", () => {
  test("the console defaults to the light theme, UTC times and shortcuts off", () => {
    expect(DEFAULT_PREFERENCES).toEqual({
      theme: "light", time: "utc", shortcuts: false, motion: "system", density: "comfortable", start: "dashboard", refresh: true,
    });
    expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES);
  });

  test("a saved choice is read back, and anything unrecognised falls back to the default", () => {
    expect(parsePreferences('{"theme":"dark","time":"local","shortcuts":false}'))
      .toEqual({ ...DEFAULT_PREFERENCES, theme: "dark", time: "local" });
    expect(parsePreferences('{"start":"//evil.test","refresh":"no","density":"tiny"}')).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences('{"theme":"neon","time":"mars"}')).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences("not json")).toEqual(DEFAULT_PREFERENCES);
  });

  test("the start page is one of the console's own", () => {
    window.localStorage.setItem("scout-console-preferences", '{"start":"readings"}');
    expect(startPath()).toBe("/readings/");
    window.localStorage.setItem("scout-console-preferences", '{"start":"../login"}');
    expect(startPath()).toBe("/dashboard/");
    window.localStorage.clear();
  });

  test("motion and row height are marked on the page for the styles", () => {
    const root = document.createElement("html");
    applyDisplay({ motion: "reduced", density: "compact" }, root);
    expect([root.hasAttribute("data-reduced-motion"), root.hasAttribute("data-compact")]).toEqual([true, true]);
    applyDisplay({ motion: "system", density: "comfortable" }, root);
    expect([root.hasAttribute("data-reduced-motion"), root.hasAttribute("data-compact")]).toEqual([false, false]);
  });

  test("system removes the pinned theme so the device setting decides", () => {
    const root = document.createElement("html");
    applyTheme("dark", root);
    expect(root.getAttribute("data-theme")).toBe("dark");
    applyTheme("system", root);
    expect(root.hasAttribute("data-theme")).toBe(false);
  });

  test("the boot script leaves light alone and only switches for a saved dark or system choice", () => {
    expect(THEME_BOOT_SCRIPT).toContain('p.theme==="dark"');
    expect(THEME_BOOT_SCRIPT).not.toContain('"light"');
  });

  describe("on the signed-out pages", () => {
    afterEach(() => {
      window.localStorage.clear();
      window.history.replaceState(null, "", "/");
      document.documentElement.setAttribute("data-theme", "light");
    });

    /** Run the boot script as the browser would, at this path, with a saved dark theme. */
    function bootAt(path: string) {
      window.localStorage.setItem("scout-console-preferences", JSON.stringify({ theme: "dark" }));
      window.history.replaceState(null, "", path);
      document.documentElement.setAttribute("data-theme", "light");
      new Function(THEME_BOOT_SCRIPT)();
      return document.documentElement.getAttribute("data-theme");
    }

    test("the boot script keeps sign-in, invite, reset and alert links light, whatever theme is saved", () => {
      for (const path of ["/login/", "/login", "/invite/?token=x", "/reset/", "/alerts/off/?t=1", "/privacy/", "/terms/"]) {
        expect(bootAt(path), path).toBe("light");
      }
    });

    test("every other page still gets the saved theme", () => {
      expect(bootAt("/dashboard/")).toBe("dark");
      expect(bootAt("/logins/")).toBe("dark");
    });

    test("isSignedOutPath names exactly those pages", () => {
      expect(["/login/", "/invite/", "/reset/", "/alerts/off/", "/privacy/", "/terms/"].every(isSignedOutPath)).toBe(true);
      expect(["/", "/dashboard/", "/alerts/", "/logins/"].some(isSignedOutPath)).toBe(false);
    });
  });
});
