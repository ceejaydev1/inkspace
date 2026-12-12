import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

const EXPIRES_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

export async function POST(req: Request) {
  try {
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
    // Temporary: return the reason so it can be read in the browser.
    // Remove the "error" field once everything works.
    return NextResponse.json(
      { ok: false, error: String(err).slice(0, 300) },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("__session", "", { path: "/", maxAge: 0 });
  return res;
}