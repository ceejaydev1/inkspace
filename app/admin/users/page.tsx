import { PageHeader, EmptyState } from "@/components/dashboard-ui";

export default function UsersPage() {
  return (
    <>
      <PageHeader
        title="Users"
        description="Everyone with an InkSpace account."
      />
      <div className="mt-8">
        <EmptyState
          title="User management is coming soon"
          text="You will be able to see accounts and change roles from here."
        />
      </div>
    </>
  );
}