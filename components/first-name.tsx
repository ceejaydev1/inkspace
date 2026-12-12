"use client";

import { useAuth } from "@/components/auth-provider";

export function FirstName({ prefix = "" }: { prefix?: string }) {
  const { profile, user } = useAuth();
  const full = profile?.displayName ?? user?.displayName ?? "";
  const first = full.split(" ")[0];
  return first ? <>{prefix + first}</> : null;
}