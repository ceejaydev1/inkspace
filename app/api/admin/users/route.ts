import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

const ROLES = ["reader", "author", "admin"];

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(req: Request) {
  const me = await getSessionUser();
  if (!me || me.role !== "admin") {
    return fail("You don't have permission to do this.", 403);
  }

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return fail("Invalid request.", 400);
  }

  let body: { uid?: unknown; role?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.", 400);
  }

  const { uid, role } = body;
  if (typeof uid !== "string" || typeof role !== "string" || !ROLES.includes(role)) {
    return fail("Invalid request.", 400);
  }
  if (uid === me.uid) {
    return fail("You can't change your own role.", 400);
  }

  try {
    await adminAuth.setCustomUserClaims(uid, { role });
    await adminDb.doc(`users/${uid}`).update({ role });
    // Forces the user to log in again so the new role takes effect.
    await adminAuth.revokeRefreshTokens(uid);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("ROLE CHANGE ERROR:", err);
    return fail("Could not change the role. Try again.", 500);
  }
}