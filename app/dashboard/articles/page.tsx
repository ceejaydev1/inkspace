import { PageHeader, ButtonLink, EmptyState } from "@/components/dashboard-ui";

export default function ArticlesPage() {
  return (
    <>
      <PageHeader
        title="Articles"
        description="Your drafts, submissions, and published work."
        action={<ButtonLink href="/dashboard/articles/new">New article</ButtonLink>}
      />
      <div className="mt-8">
        <EmptyState
          title="No articles yet"
          text="Your drafts, articles in review, and published articles will be listed here."
        />
      </div>
    </>
  );
}