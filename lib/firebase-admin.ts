import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function readPrivateKey() {
  const raw = process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? "";
  return raw
    .trim()
    .replace(/^["']|["']$/g, "") // remove outer quotes if present
    .replace(/\\n/g, "\n"); // turn \n text into real line breaks
}

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: readPrivateKey(),
      }),
    });

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);