"use client";

import Link from "next/link";
import { Dialog } from "@/components/overlays/dialog";
import { HELP_ITEM, NAV_ITEMS } from "./nav";

const KEYS: readonly { keys: string; does: string }[] = [
  ...NAV_ITEMS.map((item) => ({ keys: `G then ${item.key === "," ? "," : item.key.toUpperCase()}`, does: item.label })),
  { keys: "A", does: "Ask Fred" },
  { keys: "E", does: "Customize the dashboard" },
  { keys: "?", does: "This list" },
];

/** Every keyboard shortcut, opened with ? when shortcuts are on (audit 2, P2-36). */
export function ShortcutSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} title="Keyboard shortcuts" onClose={onClose}>
      <table className="sc-table">
        <thead><tr><th scope="col">Keys</th><th scope="col">Does</th></tr></thead>
        <tbody>
          {KEYS.map((row) => <tr key={row.keys}><td><kbd>{row.keys}</kbd></td><td>{row.does}</td></tr>)}
        </tbody>
      </table>
      <p className="sc-help">Turn shortcuts off in Settings → This browser. More in <Link className="sc-link" href={HELP_ITEM.href}>Help</Link>.</p>
    </Dialog>
  );
}
