import type { User } from "firebase/auth";

// Creates the server session cookie, then returns the user's role.
export async function startSession(user: User): Promise<string> {
  const idToken = await user.getIdToken(true);
  const res = await fetch("/api/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });

  if (!res.ok) {
    throw new Error("session-failed");
  }

  const token = await user.getIdTokenResult();
  return (token.claims.role as string) ?? "reader";
}

export function homeFor(role: string): string {
  if (role === "admin") return "/admin";
  if (role === "author") return "/dashboard";
  return "/";
}