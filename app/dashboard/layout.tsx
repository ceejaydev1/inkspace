import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  console.log("DASHBOARD CHECK:", user);

  if (!user) redirect("/login");
  if (user.role !== "author" && user.role !== "admin") {
    redirect("/not-allowed");
  }
  return <>{children}</>;
}