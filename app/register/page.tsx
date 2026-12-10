"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field, PasswordField, PrimaryButton, FormError } from "@/components/auth/ui";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ensureUserProfile } from "@/lib/user-profile";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await ensureUserProfile(cred.user);
      // Makes sure the saved name is the one typed in the form
      await updateDoc(doc(db, "users", cred.user.uid), { displayName: name });
      await sendEmailVerification(cred.user);
      router.push("/");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      description="Join InkSpace to read, write, and publish."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-rust underline-offset-4 hover:text-rust-dark hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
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
          autoComplete="new-password"
          minLength={6}
          hint="At least 6 characters."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <FormError message={error} />
        <PrimaryButton type="submit" loading={loading}>
          {loading ? "Creating account" : "Create account"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}