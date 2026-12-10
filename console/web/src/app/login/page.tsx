import type { Metadata, Viewport } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { AuthFrame, SIGNED_OUT_VIEWPORT } from "@/components/auth/auth-frame";

export const metadata: Metadata = { title: "Sign in" };
export const viewport: Viewport = SIGNED_OUT_VIEWPORT;

export default function Page() {
  return (
    <AuthFrame>
      <LoginForm />
    </AuthFrame>
  );
}
