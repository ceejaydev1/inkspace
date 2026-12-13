"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { Wordmark } from "@/components/auth/ui";
import { UserMenu } from "@/components/user-menu";

export function SiteHeader() {
  const { user, profile, loading } = useAuth();
  const canWrite = profile?.role === "author" || profile?.role === "admin";

  return (
    <header className="sticky top-0 z-10 border-b border-rule bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Wordmark />

        <div className="flex items-center gap-5 text-sm">
          <Link
          href="/articles"
          className="hidden font-medium text-ink-soft transition-colors hover:text-ink sm:inline"
        >
          Articles
        </Link>
        <Link
            href="/authors"
            className="hidden font-medium text-ink-soft transition-colors hover:text-ink sm:inline"
          >
            Authors
          </Link>
          {loading ? null : user ? (
            <>
              {canWrite && (
                
                <Link
                  href="/dashboard"
                  className="hidden font-medium text-ink-soft transition-colors hover:text-ink sm:inline"
                >
                  Dashboard
                </Link>
              )}
              <UserMenu
                links={
                  canWrite
                    ? [{ href: "/dashboard", label: "Dashboard", mobileOnly: true }]
                    : []
                }
              />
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