import Link from "next/link";
import { getSessionUser } from "@/lib/auth-server";

export default async function AdminPage() {
  const user = await getSessionUser();
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm text-ink-soft hover:text-ink">
        Back to InkSpace
      </Link>
      <h1 className="mt-6 font-display text-[32px] font-medium tracking-[-0.03em]">
        Admin
      </h1>
      <p className="mt-2 text-[15px] text-ink-soft">
        Signed in as {user?.email}. User management and the approval queue
        will live here.
      </p>
    </main>
  );
}