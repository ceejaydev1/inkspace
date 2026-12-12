"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Wordmark } from "@/components/auth/ui";

const roleLabel = {
  admin: "Administrator",
  author: "Author",
  reader: "Reader",
} as const;

export function SiteHeader() {
  const { user, profile, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const role = profile?.role ?? "reader";
  const name = profile?.displayName ?? user?.displayName ?? user?.email ?? "";
  const email = user?.email ?? "";

  const links = [
    ...(role === "author" || role === "admin"
      ? [{ href: "/dashboard", label: "Dashboard" }]
      : []),
    ...(role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  // Close the menu when the page changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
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

  async function handleLogout() {
    setOpen(false);
    await logout();
    router.push("/");
  }

  const menuItem =
    "block w-full px-4 py-2 text-left text-sm text-ink outline-none transition-colors hover:bg-rule/50 focus-visible:bg-rule/50";

  return (
    <header className="sticky top-0 z-10 border-b border-rule bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        {/* Left: logo and page links */}
        <div className="flex items-center gap-8">
          <Wordmark />
          {user && links.length > 0 && (
            <nav aria-label="Main" className="hidden items-center gap-6 sm:flex">
              {links.map((link) => {
                const active = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`text-sm font-medium outline-none transition-colors focus-visible:text-rust ${
                      active ? "text-ink" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right: account */}
        <div className="flex items-center gap-4 text-sm">
          {loading ? null : user ? (
            <div ref={menuRef} className="relative">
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
                  className="absolute right-0 mt-2 w-60 overflow-hidden rounded-md border border-rule bg-white py-1 shadow-sm"
                >
                  <div className="border-b border-rule px-4 py-3">
                    <p className="truncate font-medium">{name}</p>
                    <p className="truncate text-[13px] text-ink-muted">
                      {email}
                    </p>
                    <p className="mt-2 inline-block rounded border border-rule-strong px-1.5 py-0.5 text-xs text-ink-soft">
                      {roleLabel[role]}
                    </p>
                  </div>

                  {/* Page links appear here on small screens */}
                  {links.length > 0 && (
                    <div className="border-b border-rule py-1 sm:hidden">
                      {links.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          role="menuitem"
                          className={menuItem}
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
                      className={menuItem}
                    >
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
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