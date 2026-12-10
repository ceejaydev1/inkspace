import Link from "next/link";

export default function NotAllowed() {
  return (
    <main className="mx-auto max-w-md px-6 py-24">
      <h1 className="font-display text-[32px] font-medium tracking-[-0.03em]">
        You don't have access to this page
      </h1>
      <p className="mt-2 text-[15px] text-ink-soft">
        This area is for authors or administrators. If you think this is a
        mistake, contact the site admin.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center rounded-md bg-ink px-5 text-[15px] font-medium text-paper transition-colors hover:bg-black"
      >
        Back to home
      </Link>
    </main>
  );
}