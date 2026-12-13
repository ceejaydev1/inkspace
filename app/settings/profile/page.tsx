"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/components/auth-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Field } from "@/components/auth/ui";

const MAX_BIO = 300;

export default function ProfileSettingsPage() {
  const { user, profile, loading } = useAuth();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(new URLSearchParams(window.location.search).get("saved") === "1");
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      window.location.assign("/login");
      return;
    }
    getDoc(doc(db, "users", user.uid))
      .then((snap) => {
        setName((snap.get("displayName") as string) ?? user.displayName ?? "");
        setBio((snap.get("bio") as string) ?? "");
        setReady(true);
      })
      .catch(() => {
        setName(user.displayName ?? "");
        setReady(true);
      });
  }, [user, loading]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio }),
      });
      if (res.ok) {
        // Reload so the header and every page pick up the new name.
        window.location.assign("/settings/profile?saved=1");
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(
        res.status === 401
          ? "Log in again to save your profile."
          : (data.error ?? "Could not save your profile. Try again.")
      );
    } catch {
      setError("Network problem. Check your connection and try again.");
    }
    setBusy(false);
  }

  const isAuthor = profile?.role === "author" || profile?.role === "admin";

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-xl px-6 pb-20 pt-14">
          <h1 className="font-display text-[34px] font-medium leading-tight tracking-[-0.03em] sm:text-[44px]">
            Profile
          </h1>
          <p className="mt-2 text-[17px] text-ink-soft">
            {isAuthor
              ? "This is what readers see on your author page."
              : "Your name appears next to your comments."}
          </p>

          {!ready ? (
            <p className="mt-8 text-sm text-ink-muted">Loading</p>
          ) : (
            <form onSubmit={save} className="mt-8 space-y-5">
              <Field
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                autoComplete="name"
                required
              />

              <div>
                <label htmlFor="bio" className="mb-1.5 block text-sm font-medium">
                  Bio
                </label>
                <textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={MAX_BIO}
                  rows={4}
                  placeholder="A few words about you and what you write about"
                  className="w-full resize-y rounded-md border border-rule-strong bg-white px-3.5 py-2.5 text-[15px] leading-relaxed outline-none placeholder:text-ink-muted/60 hover:border-ink-muted focus:border-rust focus:ring-2 focus:ring-rust/25"
                />
                <p className="mt-1.5 text-right text-xs tabular-nums text-ink-muted">
                  {bio.length}/{MAX_BIO}
                </p>
              </div>

              <p className="text-sm text-ink-muted">
                Email: {user?.email} (not shown publicly)
              </p>

              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-alert/25 bg-alert/5 px-3.5 py-2.5 text-sm text-alert"
                >
                  {error}
                </p>
              )}
              {saved && !error && (
                <p role="status" className="text-sm text-ink-soft">
                  Profile saved.
                </p>
              )}

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  disabled={busy || !name.trim()}
                  className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-medium text-paper outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? "Saving" : "Save profile"}
                </button>
                {isAuthor && user && (
                  <Link
                    href={`/authors/${user.uid}`}
                    className="text-sm font-medium text-rust underline-offset-4 hover:underline"
                  >
                    View your public page
                  </Link>
                )}
              </div>
            </form>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}