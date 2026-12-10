import { Wordmark } from "@/components/auth/ui";

export function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <Wordmark />
        <p>© 2026 InkSpace. All rights reserved.</p>
      </div>
    </footer>
  );
}