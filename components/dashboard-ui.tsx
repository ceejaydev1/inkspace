import Link from "next/link";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-[28px] font-medium leading-tight tracking-[-0.03em] sm:text-[32px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
}) {
  const styles =
    variant === "primary"
      ? "bg-ink text-paper hover:bg-black"
      : "border border-rule-strong text-ink hover:border-ink-muted";
  return (
    <Link
      href={href}
      className={`inline-flex h-10 items-center rounded-md px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2 ${styles}`}
    >
      {children}
    </Link>
  );
}

export function Stats({ items }: { items: { label: string; value: number | string }[] }) {
  return (
    <dl className="mt-8 flex flex-wrap gap-x-14 gap-y-6 border-y border-rule py-6">
      {items.map((item) => (
        <div key={item.label}>
          <dd className="font-display text-[34px] font-medium leading-none tracking-[-0.03em] tabular-nums">
            {item.value}
          </dd>
          <dt className="mt-2 text-sm text-ink-muted">{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-base font-medium">{title}</h2>
      {children}
    </section>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="border border-dashed border-rule-strong px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      <p className="mx-auto mt-1.5 max-w-sm text-[15px] leading-relaxed text-ink-soft">
        {text}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}