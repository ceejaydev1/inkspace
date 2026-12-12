"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/auth/ui";
import { UserMenu } from "@/components/user-menu";

type Role = "admin" | "author" | "reader";
type NavItem = { href: string; label: string; exact?: boolean };

const writing: NavItem[] = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/articles", label: "Articles" },
];

const manage: NavItem[] = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/queue", label: "Approval queue" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/users", label: "Users" },
];

const crumbLabels: Record<string, string> = {
  dashboard: "Dashboard",
  articles: "Articles",
  new: "New article",
  edit: "Edit",
  admin: "Administration",
  queue: "Approval queue",
  users: "Users",
  categories: "Categories",
};

export function AppShell({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const sections = [
    { label: "Write", items: writing },
    ...(role === "admin" ? [{ label: "Manage", items: manage }] : []),
  ];

const crumbs = pathname
  .split("/")
  .filter((segment) => segment in crumbLabels)
  .map((segment) => crumbLabels[segment]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-ink/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-rule bg-paper transition-transform duration-200 motion-reduce:transition-none lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center px-5">
          <Wordmark />
        </div>

        <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 py-4">
          {sections.map((section) => (
            <div key={section.label} className="mb-6">
              <p className="mb-1.5 px-3 text-xs font-medium text-ink-muted">
                {section.label}
              </p>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex h-9 items-center rounded-md px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rust/40 ${
                          active
                            ? "bg-rule/60 font-medium text-ink"
                            : "text-ink-soft hover:bg-rule/40 hover:text-ink"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main column */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-rule bg-paper/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
              className="grid size-9 place-items-center rounded-md text-ink-soft outline-none transition-colors hover:bg-rule/50 focus-visible:ring-2 focus-visible:ring-rust/40 lg:hidden"
            >
              <svg
                viewBox="0 0 20 20"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden
              >
                <path d="M3 5.5h14M3 10h14M3 14.5h14" />
              </svg>
            </button>

            <nav aria-label="Breadcrumb" className="min-w-0 truncate text-sm">
              {crumbs.map((crumb, i) => (
                <span key={`${crumb}-${i}`}>
                  {i > 0 && <span className="mx-2 text-rule-strong">/</span>}
                  <span
                    className={
                      i === crumbs.length - 1
                        ? "font-medium text-ink"
                        : "text-ink-muted"
                    }
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="hidden text-sm font-medium text-ink-soft transition-colors hover:text-ink sm:inline"
            >
              View site
            </Link>
            <UserMenu
              links={[{ href: "/", label: "View site", mobileOnly: true }]}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}