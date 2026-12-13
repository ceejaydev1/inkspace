"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";

const roleLabel = {
  admin: "Administrator",
  author: "Author",
  reader: "Reader",
} as const;

export type MenuLink = { href: string; label: string; mobileOnly?: boolean };

export function UserMenu({ links = [] }: { links?: MenuLink[] }) {
  const { user, profile, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  const role = profile?.role ?? "reader";
  const name = profile?.displayName ?? user.displayName ?? user.email ?? "";

  async function handleLogout() {
    setOpen(false);
    await logout();
    window.location.assign("/");
  }

  const item =
    "block w-full px-4 py-2 text-left text-sm text-ink outline-none transition-colors hover:bg-rule/50 focus-visible:bg-rule/50";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2"
      >
        <span className="grid size-9 place-items-center rounded-full bg-ink text-sm font-medium text-paper">
          {name.charAt(0).toUpperCase()}
        </span>
        <svg
          viewBox="0 0 12 12"
          className={`size-3 text-ink-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden
        >
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-md border border-rule bg-white py-1 shadow-sm"
        >
          <div className="border-b border-rule px-4 py-3">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-[13px] text-ink-muted">{user.email}</p>
            <p className="mt-2 inline-block rounded border border-rule-strong px-1.5 py-0.5 text-xs text-ink-soft">
              {roleLabel[role]}
            </p>
          </div>

          {links.length > 0 && (
          <div className="border-b border-rule py-1">
            <Link
              href="/saved"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={item}
            >
              Saved articles
            </Link>
            <Link
              href="/settings/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={item}
            >
              Profile
            </Link>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className={`${item} ${link.mobileOnly ? "sm:hidden" : ""}`}
              >
                {link.label}
              </Link>
              
            ))}
          </div>
          )}

          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className={item}
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}