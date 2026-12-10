import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { ResetForm } from "@/components/auth/token-forms";
import { AuthFrame, SIGNED_OUT_VIEWPORT } from "@/components/auth/auth-frame";

export const metadata: Metadata = { title: "Set a new password" };
export const viewport: Viewport = SIGNED_OUT_VIEWPORT;

export default function Page() {
  return (
    <AuthFrame>
      <Suspense fallback={null}><ResetForm /></Suspense>
    </AuthFrame>
  );
}
