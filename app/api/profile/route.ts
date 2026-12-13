import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function PATCH(req: Request) {
  const me = await getSessionUser();
  if (!me) return fail("Log in again to save your profile.", 401);

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return fail("Invalid request.", 400);
  }

  let payload: { name?: unknown; bio?: unknown };
  try {
    payload = await req.json();
  } catch {
    return fail("Invalid request.", 400);
  }

  const name =
    typeof payload.name === "string"
      ? payload.name.replace(/\s+/g, " ").trim()
      : "";
  if (name.length < 1 || name.length > 60) {
    return fail("Enter a name of up to 60 characters.", 400);
  }

  const bio =
    typeof payload.bio === "string"
      ? payload.bio.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim()
      : "";
  if (bio.length > 300) {
    return fail("Keep your bio under 300 characters.", 400);
  }

  try {
    await adminAuth.updateUser(me.uid, { displayName: name });
    await adminDb.doc(`users/${me.uid}`).set({ displayName: name, bio }, { merge: true });

    // Keep the byline on this person's articles in sync.
    const articles = await adminDb
      .collection("articles")
      .where("authorId", "==", me.uid)
      .limit(400)
      .get();
    const batch = adminDb.batch();
    for (const d of articles.docs) {
      if (d.get("authorName") !== name) batch.update(d.ref, { authorName: name });
    }
    await batch.commit();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PROFILE ERROR:", err);
    return fail("Could not save your profile. Try again.", 500);
  }
}