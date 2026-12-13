export function authErrorMessage(err: unknown): string {
  const code =
    (err as { code?: string })?.code ?? (err as Error)?.message ?? "";

  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try logging in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Choose a stronger password with at least 6 characters.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network problem. Check your connection and try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled yet.";
    case "session-failed":
      return "Signed in, but the server could not start your session. Please try again later.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return ""; // the user closed the popup, so there is nothing to report
    case "auth/user-disabled":
      return "This account has been deactivated. Contact the site administrator.";
    default:
      return "Something went wrong. Please try again.";
  }
}