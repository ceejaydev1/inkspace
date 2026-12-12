"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field, PrimaryButton, FormError } from "@/components/auth/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? "";
      // Only show errors the user can act on. For anything else (including
      // "no account with this email"), show the same success message, so the
      // form can't be used to find out which emails are registered.
      if (
        code === "auth/invalid-email" ||
        code === "auth/network-request-failed" ||
        code === "auth/too-many-requests"
      ) {
        setError(authErrorMessage(err));
      } else {
        setSent(true);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      description="Enter your email and we'll send you a link to choose a new password."
      footer={
        <>
          Remembered it?{" "}
          <Link
            href="/login"
            className="font-medium text-rust underline-offset-4 hover:text-rust-dark hover:underline"
          >
            Back to log in
          </Link>
        </>
      }
    >
      {sent ? (
        <div
          role="status"
          className="rounded-md border border-rule-strong bg-white px-4 py-4 text-[15px] leading-relaxed"
        >
          <p className="font-medium">Check your inbox</p>
          <p className="mt-1 text-ink-soft">
            If an account exists for {email.trim()}, we've sent a reset link.
            It can take a few minutes, so check your spam folder too.
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="mt-3 text-sm font-medium text-rust underline-offset-4 hover:underline"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <FormError message={error} />
          <PrimaryButton type="submit" loading={loading}>
            {loading ? "Sending" : "Send reset link"}
          </PrimaryButton>
        </form>
      )}
    </AuthShell>
  );
}