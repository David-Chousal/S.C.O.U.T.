import type { Metadata, Viewport } from "next";
import { SIGNED_OUT_VIEWPORT } from "@/components/auth/auth-frame";
import { Terms } from "@/components/legal/terms";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using the S.C.O.U.T. Console, a student research project: who can use it, how, and what the data is good for.",
};
export const viewport: Viewport = SIGNED_OUT_VIEWPORT;

export default function Page() {
  return <Terms />;
}
