import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase-admin";

export type SessionUser = {
  uid: string;
  email?: string;
  role: "admin" | "author" | "reader";
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookie = (await cookies()).get("__session")?.value;
  if (!cookie) return null;

  try {
    const decoded = await adminAuth.verifySessionCookie(cookie, true);
    return {
      uid: decoded.uid,
      email: decoded.email,
      role: (decoded.role as SessionUser["role"]) ?? "reader",
    };
  } catch {
    return null;
  }
}