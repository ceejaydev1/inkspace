import { PageHeader, EmptyState } from "@/components/dashboard-ui";

export default function QueuePage() {
  return (
    <>
      <PageHeader
        title="Approval queue"
        description="Articles submitted by authors, waiting for a decision."
      />
      <div className="mt-8">
        <EmptyState
          title="The queue is empty"
          text="When an author submits an article, it will appear here to approve or reject."
        />
      </div>
    </>
  );
}