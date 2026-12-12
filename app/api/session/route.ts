import { NextResponse } from "next/server";

const EXPIRES_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

function envReport() {
  const key = process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? "";
  return {
    hasProjectId: !!process.env.FIREBASE_ADMIN_PROJECT_ID,
    hasClientEmail: !!process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    keyLength: key.length,
    keyStartsWithBegin: key.replace(/^["']/, "").startsWith("-----BEGIN"),
    keyHasRealNewlines: key.includes("\n"),
    keyHasEscapedNewlines: key.includes("\\n"),
  };
}

export async function POST(req: Request) {
  try {
    const { adminAuth } = await import("@/lib/firebase-admin");
    const { idToken } = await req.json();
    await adminAuth.verifyIdToken(idToken);
    const cookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: EXPIRES_MS,
    });

    const res = NextResponse.json({ ok: true });
    res.cookies.set("__session", cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: EXPIRES_MS / 1000,
    });
    return res;
  } catch (err) {
    console.error("SESSION ERROR:", err);
    // Temporary diagnostics. Remove once everything works.
    return NextResponse.json(
      { ok: false, error: String(err).slice(0, 300), env: envReport() },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("__session", "", { path: "/", maxAge: 0 });
  return res;
}