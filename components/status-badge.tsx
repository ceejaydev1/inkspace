import type { ArticleStatus } from "@/lib/articles";

const styles: Record<ArticleStatus, string> = {
  draft: "border border-rule-strong text-ink-soft",
  pending: "bg-rust/10 text-rust-dark",
  published: "bg-ink text-paper",
  rejected: "border border-alert/30 text-alert",
};

const labels: Record<ArticleStatus, string> = {
  draft: "Draft",
  pending: "In review",
  published: "Published",
  rejected: "Needs changes",
};

export function StatusBadge({ status }: { status: ArticleStatus }) {
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}