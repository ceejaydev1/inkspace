import {
  PageHeader,
  ButtonLink,
  Stats,
  Section,
  EmptyState,
} from "@/components/dashboard-ui";
import { FirstName } from "@/components/first-name";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title={
          <>
            Welcome back
            <FirstName prefix=", " />
          </>
        }
        description="Here is where your writing stands."
        action={<ButtonLink href="/dashboard/articles/new">New article</ButtonLink>}
      />

      <Stats
        items={[
          { label: "Drafts", value: 0 },
          { label: "In review", value: 0 },
          { label: "Published", value: 0 },
          { label: "Total views", value: 0 },
        ]}
      />

      <Section title="Recent articles">
        <EmptyState
          title="You haven't written anything yet"
          text="Start a draft. It saves as you write, and you can submit it for review when it's ready."
          action={
            <ButtonLink href="/dashboard/articles/new">Write your first article</ButtonLink>
          }
        />
      </Section>
    </>
  );
}