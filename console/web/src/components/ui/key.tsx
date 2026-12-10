"use client";

import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { useOptionalToast } from "@/components/feedback/toaster";
import { usePreferences } from "@/lib/preferences-context";
import { Icon } from "./icon";
import type { IconName } from "./icon-paths";

interface KeyProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "danger": the red key for every delete, revoke and sign out (decided 2026-12-08). */
  variant?: "default" | "primary" | "danger";
  size?: "md" | "sm";
  icon?: IconName;
  shortcut?: string;
  /** Icon-only keys must also pass aria-label. */
  iconOnly?: boolean;
  /** Why this person cannot use it (lockReason). The key keeps its look and focus, and says
   * this instead of acting when pressed. */
  locked?: string;
  children?: ReactNode;
  /** React 19 passes ref as a prop; it lands on the button (the sign-in card focuses its guest key). */
  ref?: Ref<HTMLButtonElement>;
}

export function Key({ variant = "default", size = "md", icon, shortcut, iconOnly = false, type = "button", className, children, locked, onClick, ...rest }: KeyProps) {
  const classes = [
    "sc-key",
    variant !== "default" && `sc-key--${variant}`,
    size === "sm" && "sc-key--sm",
    iconOnly && "sc-key--icon",
    className,
  ].filter(Boolean).join(" ");
  // A keycap only when shortcuts are on, so a key never shows a shortcut that does nothing (D13).
  const { preferences } = usePreferences();
  const toast = useOptionalToast();
  const press: KeyProps["onClick"] = locked
    ? (event) => { event.preventDefault(); toast?.show({ tone: "neutral", title: locked }); }
    : onClick;

  return (
    <button type={type} className={classes} data-locked={locked ? "" : undefined} onClick={press} {...rest}>
      {icon && <Icon name={icon} />}
      {!iconOnly && children}
      {shortcut && preferences.shortcuts && <kbd aria-hidden="true">{shortcut}</kbd>}
    </button>
  );
}
