import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase-admin";

export async function GET() {
  const cookie = (await cookies()).get("__session")?.value;
  if (!cookie) return NextResponse.json({ cookie: false });

  try {
    const d = await adminAuth.verifySessionCookie(cookie, true);
    return NextResponse.json({
      cookie: true,
      ok: true,
      uid: d.uid,
      role: d.role ?? null,
    });
  } catch (e) {
    return NextResponse.json({ cookie: true, ok: false, error: String(e) });
  }
}   