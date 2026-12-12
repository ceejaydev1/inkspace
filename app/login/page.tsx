"use client";

import { useState } from "react";
import Link from "next/link";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  Field,
  PasswordField,
  PrimaryButton,
  GoogleButton,
  FormError,
  Divider,
} from "@/components/auth/ui";
import { startSession, homeFor } from "@/lib/session";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const role = await startSession(cred.user);
      // Full page load, so the server sees the new session cookie
      window.location.assign(homeFor(role));
      return; // keep the button in its loading state while the page changes
    } catch (err) {
      setError(authErrorMessage(err));
    }
    setLoading(false);
  }

  async function handleGoogle() {
    setError("");
    setGoogleLoading(true);
    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      const role = await startSession(cred.user);
      window.location.assign(homeFor(role));
      return;
    } catch (err) {
      setError(authErrorMessage(err));
    }
    setGoogleLoading(false);
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Log in to continue to your InkSpace account."
      footer={
        <>
          New to InkSpace?{" "}
          <Link
            href="/register"
            className="font-medium text-rust underline-offset-4 hover:text-rust-dark hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton onClick={handleGoogle} loading={googleLoading} />

      <div className="my-6">
        <Divider>or</Divider>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <div className="-mt-2 text-right">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-ink-soft underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <FormError message={error} />
        <PrimaryButton type="submit" loading={loading}>
          {loading ? "Logging in" : "Log in"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}