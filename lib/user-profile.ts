import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "@/lib/firebase";

export type Role = "admin" | "author" | "reader";

export type UserProfile = {
  displayName: string;
  email: string | null;
  photoURL: string | null;
  role: Role;
  status: "active" | "deactivated";
};

// Creates users/{uid} the first time someone signs in. If it already exists, it returns it.
export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const ref = doc(db, "users", user.uid);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists()) return snap.data() as UserProfile;

    const profile: UserProfile = {
      displayName: user.displayName ?? user.email?.split("@")[0] ?? "Reader",
      email: user.email,
      photoURL: user.photoURL,
      role: "reader",
      status: "active",
    };
    tx.set(ref, { ...profile, createdAt: serverTimestamp() });
    return profile;
  });
}