import { NextResponse } from "next/server";

const EXPIRES_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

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
    // Temporary: split the message into short lines so it is readable.
    const text = String(err);
    const lines = text.match(/.{1,90}/g) ?? [];
    return NextResponse.json(
      { ok: false, node: process.version, lines },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("__session", "", { path: "/", maxAge: 0 });
  return res;
}