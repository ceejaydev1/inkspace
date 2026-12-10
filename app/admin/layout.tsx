import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/not-allowed");
  return <>{children}</>;
}