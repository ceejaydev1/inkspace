import { Wordmark } from "@/components/auth/ui";

const points = [
  "A focused editor for writing",
  "Every article reviewed before it goes live",
  "Clean, distraction-free reading",
];

export function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-paper text-ink lg:grid-cols-[5fr_6fr]">
      {/* Brand panel (desktop only) */}
      <aside
        className="relative hidden flex-col justify-between bg-ink px-12 py-10 text-paper lg:flex xl:px-16"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      >
        <Wordmark light />

        <div className="max-w-md">
          <h2 className="font-display text-[40px] font-medium leading-[1.1] tracking-[-0.03em]">
            Good writing deserves a good home.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-paper/65">
            Publish your stories, find voices worth following, and read
            without the noise.
          </p>
        </div>

        <ol className="divide-y divide-paper/15 border-y border-paper/15 text-sm">
          {points.map((text, i) => (
            <li key={text} className="flex items-baseline gap-4 py-3.5">
              <span className="w-5 tabular-nums text-paper/45">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-paper/85">{text}</span>
            </li>
          ))}
        </ol>
      </aside>

      {/* Form side */}
      <main className="flex flex-col px-6 py-8 sm:px-10">
        <div className="lg:hidden">
          <Wordmark />
        </div>

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-[32px] font-medium leading-tight tracking-[-0.03em]">
            {title}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            {description}
          </p>

          <div className="mt-8">{children}</div>

          <p className="mt-8 text-sm text-ink-soft">{footer}</p>
        </div>
      </main>
    </div>
  );
}