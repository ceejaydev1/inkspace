"use client";

import { useId, useState } from "react";
import Link from "next/link";

const inputClass =
  "h-11 w-full rounded-md border border-rule-strong bg-white px-3.5 text-[15px] text-ink " +
  "placeholder:text-ink-muted/60 outline-none transition-colors " +
  "hover:border-ink-muted focus:border-rust focus:ring-2 focus:ring-rust/25 " +
  "disabled:cursor-not-allowed disabled:opacity-60";

const labelClass = "mb-1.5 block text-sm font-medium text-ink";

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 font-display text-[21px] font-medium tracking-[-0.03em] ${
        light ? "text-paper" : "text-ink"
      }`}
    >
      <svg viewBox="0 0 64 64" className="size-6" aria-hidden>
        <path
          fill="currentColor"
          d="M12 8h40v8H36v9h-8v-9H12V8Zm16 31h8v9h16v8H12v-8h16v-9Z"
        />
        <rect
          x="28"
          y="28"
          width="8"
          height="8"
          fill={light ? "#818cf8" : "#4f46e5"}
        />
      </svg>
      InkSpace
    </Link>
  );
}

type FieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  hint?: string;
};

export function Field({ label, hint, className, ...props }: FieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input id={id} className={inputClass} {...props} />
      {hint && <p className="mt-1.5 text-[13px] text-ink-muted">{hint}</p>}
    </div>
  );
}

export function PasswordField({ label, hint, ...props }: FieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={`${inputClass} pr-16`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 rounded-r-md px-3.5 text-[13px] font-medium text-ink-soft outline-none transition-colors hover:text-ink focus-visible:text-rust"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-[13px] text-ink-muted">{hint}</p>}
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="size-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

const buttonBase =
  "inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-md px-4 text-[15px] font-medium " +
  "outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2 " +
  "focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-60";

export function PrimaryButton({
  loading,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      className={`${buttonBase} bg-ink text-paper hover:bg-black active:translate-y-px`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function GoogleButton({
  loading,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type="button"
      className={`${buttonBase} border border-rule-strong bg-white text-ink hover:border-ink-muted hover:bg-paper active:translate-y-px`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <Spinner />
      ) : (
        <svg className="size-[18px]" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="#4285F4"
            d="M23.5 12.27c0-.82-.07-1.6-.21-2.36H12v4.47h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.27-2.09 3.57-5.17 3.57-8.73Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3a7.2 7.2 0 0 1-10.7-3.78H1.37v3.09A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.36 14.32a7.2 7.2 0 0 1 0-4.64V6.59H1.37a12 12 0 0 0 0 10.82l3.99-3.09Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.43-3.43A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.37 6.59l3.99 3.09A7.16 7.16 0 0 1 12 4.75Z"
          />
        </svg>
      )}
      Continue with Google
    </button>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-md border border-alert/25 bg-alert/5 px-3.5 py-2.5 text-sm text-alert"
    >
      {message}
    </p>
  );
}

export function Divider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-[13px] text-ink-muted">
      <span className="h-px flex-1 bg-rule" />
      {children}
      <span className="h-px flex-1 bg-rule" />
    </div>
  );
}