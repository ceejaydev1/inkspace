"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth-provider";

const primary =
  "inline-flex h-11 items-center rounded-md bg-ink px-5 text-[15px] font-medium text-paper outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2";
const secondary =
  "inline-flex h-11 items-center rounded-md border border-rule-strong px-5 text-[15px] font-medium text-ink outline-none transition-colors hover:border-ink-muted focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2";

export function HeroActions() {
  const { user, loading } = useAuth();
  if (loading) return <div className="mt-9 h-11" />;

  return (
    <div className="mt-9 flex flex-wrap items-center gap-3">
      {user ? (
        <Link href="/articles" className={primary}>
          Browse articles
        </Link>
      ) : (
        <>
          <Link href="/register" className={primary}>
            Create an account
          </Link>
          <Link href="/articles" className={secondary}>
            Browse articles
          </Link>
        </>
      )}
    </div>
  );
}