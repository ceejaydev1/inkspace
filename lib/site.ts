export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://inkspace-six.vercel.app"
).replace(/\/$/, "");

export function formatDate(ms: number) {
  if (!ms) return "";
  return new Date(ms).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}