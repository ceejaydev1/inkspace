import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-server";
import { AppShell } from "@/components/app-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "author" && user.role !== "admin") {
    redirect("/not-allowed");
  }
  return <AppShell role={user.role}>{children}</AppShell>;
}