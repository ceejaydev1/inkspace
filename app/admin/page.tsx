import { PageHeader, Stats, Section, EmptyState } from "@/components/dashboard-ui";

export default function AdminPage() {
  return (
    <>
      <PageHeader
        title="Administration"
        description="Review submissions and manage people and content."
      />

      <Stats
        items={[
          { label: "Awaiting review", value: 0 },
          { label: "Published articles", value: 0 },
          { label: "Open reports", value: 0 },
        ]}
      />

      <Section title="Needs your attention">
        <EmptyState
          title="Nothing to review"
          text="Articles that authors submit for review will wait here for your approval."
        />
      </Section>
    </>
  );
}