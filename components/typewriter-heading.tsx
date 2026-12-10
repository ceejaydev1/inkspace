"use client";

import { useEffect, useState } from "react";

export function TypewriterHeading({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    // Respect "reduce motion": show the full headline immediately
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(text.length);
      return;
    }

    let i = 0;
    let interval: ReturnType<typeof setInterval> | undefined;

    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) clearInterval(interval);
      }, 55);
    }, 500);

    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [text]);

  const typing = count < text.length;

  return (
    <h1 className={className}>
      {/* Full text for screen readers */}
      <span className="sr-only">{text}</span>

      {/* Visible typing effect. The hidden copy reserves the space,
          so the page doesn't jump while the text appears. */}
      <span aria-hidden className="relative block">
        <span className="invisible">{text}</span>
        <span className="absolute inset-0">
          {text.slice(0, count)}
          <span className="caret" data-typing={typing} />
        </span>
      </span>
    </h1>
  );
}