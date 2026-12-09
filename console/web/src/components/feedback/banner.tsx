import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon-paths";

interface BannerProps {
  tone?: "caution" | "failed" | "info" | "ok";
  icon?: IconName;
  action?: ReactNode;
  children: ReactNode;
}

// Each tone has its own glyph, so the message's weight reads without colour (audit 2, P2-42).
const TONE_ICON: Record<NonNullable<BannerProps["tone"]>, IconName> = { failed: "failed", caution: "warning", info: "info", ok: "check" };

export function Banner({ tone = "caution", icon, action, children }: BannerProps) {
  const toneClass = tone === "caution" ? "" : ` sc-banner--${tone}`;
  return (
    <div className={`sc-banner${toneClass}`} role={tone === "failed" ? "alert" : "status"}>
      <Icon name={icon ?? TONE_ICON[tone]} />
      <span>{children}</span>
      {action && <span className="sc-banner__end">{action}</span>}
    </div>
  );
}
