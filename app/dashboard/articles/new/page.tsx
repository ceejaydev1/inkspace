import { PageHeader, EmptyState, ButtonLink } from "@/components/dashboard-ui";

export default function NewArticlePage() {
  return (
    <>
      <PageHeader title="New article" />
      <div className="mt-8">
        <EmptyState
          title="The editor is coming next"
          text="The writing editor is the next part of the build."
          action={
            <ButtonLink href="/dashboard/articles" variant="secondary">
              Back to articles
            </ButtonLink>
          }
        />
      </div>
    </>
  );
}