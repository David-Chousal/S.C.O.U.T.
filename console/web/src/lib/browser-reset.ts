import { STORAGE_KEY as RANGE_KEY } from "./dashboard/range";
import { STORAGE_KEY as TILE_ORDER_KEY } from "./dashboard/tile-order";
import { STORAGE_KEY as TILE_SIZES_KEY } from "./dashboard/tile-sizes";
import { STORAGE_KEY as SCALE_KEY } from "./dashboard/time-scale";
import { STORAGE_KEY as PREFERENCES_KEY } from "./preferences";
import { STORAGE_KEY as LAYOUT_KEY } from "./shell-layout";

const KEYS = [PREFERENCES_KEY, LAYOUT_KEY, RANGE_KEY, SCALE_KEY, TILE_ORDER_KEY, TILE_SIZES_KEY];

/** Forget how this browser shows the console. Report drafts are work, not settings, so they stay. */
export function forgetBrowserSettings(): void {
  try {
    KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Storage blocked: nothing was saved, so reloading the page is already a reset.
  }
}
