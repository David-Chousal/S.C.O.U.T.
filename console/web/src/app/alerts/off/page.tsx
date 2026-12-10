import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { AlertOffForm } from "@/components/auth/alert-off-form";
import { AuthFrame, SIGNED_OUT_VIEWPORT } from "@/components/auth/auth-frame";

export const metadata: Metadata = { title: "Turn off an alert" };
export const viewport: Viewport = SIGNED_OUT_VIEWPORT;

export default function Page() {
  return (
    <AuthFrame>
      <Suspense fallback={null}><AlertOffForm /></Suspense>
    </AuthFrame>
  );
}
