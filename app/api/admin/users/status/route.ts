import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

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

  let body: { uid?: unknown; active?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.", 400);
  }

  const { uid, active } = body;
  if (
    typeof uid !== "string" ||
    uid.length === 0 ||
    uid.length > 128 ||
    typeof active !== "boolean"
  ) {
    return fail("Invalid request.", 400);
  }
  if (uid === me.uid) {
    return fail("You can't deactivate your own account.", 400);
  }

  try {
    const target = await adminAuth.getUser(uid);
    if (!active && target.customClaims?.role === "admin") {
      return fail("Change this person's role before deactivating them.", 400);
    }

    await adminAuth.updateUser(uid, { disabled: !active });
    // Ends their current sessions, so the change takes effect right away.
    if (!active) await adminAuth.revokeRefreshTokens(uid);
    await adminDb
      .doc(`users/${uid}`)
      .set({ status: active ? "active" : "deactivated" }, { merge: true });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("USER STATUS ERROR:", err);
    return fail("Could not update the account. Try again.", 500);
  }
}