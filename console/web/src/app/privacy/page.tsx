import type { Metadata, Viewport } from "next";
import { SIGNED_OUT_VIEWPORT } from "@/components/auth/auth-frame";
import { PrivacyPolicy } from "@/components/legal/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What the S.C.O.U.T. Console keeps about the people who use it, for how long, and who handles it.",
};
export const viewport: Viewport = SIGNED_OUT_VIEWPORT;

export default function Page() {
  return <PrivacyPolicy />;
}
