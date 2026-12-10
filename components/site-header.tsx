"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { Wordmark } from "@/components/auth/ui";

export function SiteHeader() {
  const { user, profile, loading, logout } = useAuth();
  const name = profile?.displayName ?? user?.displayName ?? user?.email ?? "";

  return (
    <header className="sticky top-0 z-10 border-b border-rule bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Wordmark />

        <div className="flex items-center gap-5 text-sm">
          {loading ? null : user ? (
            <>
              <span className="hidden items-center gap-2.5 sm:flex">
                <span
                  aria-hidden
                  className="grid size-7 place-items-center rounded-full bg-ink text-xs font-medium text-paper"
                >
                  {name.charAt(0).toUpperCase()}
                </span>
                <span className="font-medium">{name}</span>
              </span>
              {profile?.role === "admin" && (
  <Link href="/admin" className="font-medium text-ink-soft transition-colors hover:text-ink">
    Admin
  </Link>
)}
{(profile?.role === "author" || profile?.role === "admin") && (
  <Link href="/dashboard" className="font-medium text-ink-soft transition-colors hover:text-ink">
    Dashboard
  </Link>
)}
              <button
                onClick={logout}
                className="font-medium text-ink-soft outline-none transition-colors hover:text-ink focus-visible:text-rust"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="font-medium text-ink-soft transition-colors hover:text-ink"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-md bg-ink px-3.5 font-medium text-paper outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}