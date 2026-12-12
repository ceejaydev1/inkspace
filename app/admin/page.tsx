"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader, Stats, Section, EmptyState } from "@/components/dashboard-ui";
import { countByStatus } from "@/lib/review";

export default function AdminPage() {
  const [pending, setPending] = useState<number | null>(null);
  const [published, setPublished] = useState<number | null>(null);

  useEffect(() => {
    countByStatus("pending").then(setPending).catch(() => setPending(null));
    countByStatus("published").then(setPublished).catch(() => setPublished(null));
  }, []);

  return (
    <>
      <PageHeader
        title="Administration"
        description="Review submissions and manage people and content."
      />

      <Stats
        items={[
          { label: "Awaiting review", value: pending ?? "-" },
          { label: "Published articles", value: published ?? "-" },
        ]}
      />

      <Section title="Needs your attention">
        {pending && pending > 0 ? (
          <Link
            href="/admin/queue"
            className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-medium text-paper outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2"
          >
            Review {pending} {pending === 1 ? "article" : "articles"}
          </Link>
        ) : (
          <EmptyState
            title="Nothing to review"
            text="Articles that authors submit for review will wait here for your approval."
          />
        )}
      </Section>
    </>
  );
}