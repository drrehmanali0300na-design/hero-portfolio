"use client";

import { useEffect, useState } from "react";

/**
 * Hero typing effect: three different lines are typed out one by one,
 * held on screen, erased, and replaced by the next line — in a loop.
 * The first line is rendered in full on the server, so the hero content
 * is always readable even before/without JavaScript.
 */
const LINES = [
  "Full-Stack Web Developer",
  "Building Marketplaces & AI Tools",
  "Django, React & Modern Web Apps",
] as const;

const TYPE_MS = 65; // per character while typing
const ERASE_MS = 32; // per character while erasing
const HOLD_MS = 2100; // full line stays visible
const GAP_MS = 420; // pause on empty before next line

export default function TypingText() {
  const [lineIndex, setLineIndex] = useState(0);
  const [text, setText] = useState<string>(LINES[0]);
  const [erasing, setErasing] = useState(false);

  useEffect(() => {
    const line = LINES[lineIndex];

    // Respect reduced-motion: swap whole lines, no typing animation.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const swap = window.setTimeout(() => {
        const next = (lineIndex + 1) % LINES.length;
        setLineIndex(next);
        setText(LINES[next]);
      }, 3000);
      return () => window.clearTimeout(swap);
    }

    let delay: number;
    if (!erasing && text === line) {
      delay = HOLD_MS;
    } else if (erasing && text === "") {
      delay = GAP_MS;
    } else {
      delay = erasing ? ERASE_MS : TYPE_MS;
    }

    const timer = window.setTimeout(() => {
      if (!erasing && text === line) {
        setErasing(true);
      } else if (erasing && text === "") {
        setErasing(false);
        setLineIndex((lineIndex + 1) % LINES.length);
      } else if (erasing) {
        setText(line.slice(0, text.length - 1));
      } else {
        setText(line.slice(0, text.length + 1));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [text, erasing, lineIndex]);

  return (
    <p className="hero-typing" aria-label={LINES.join(". ")}>
      <span className="hero-typing-text" aria-hidden="true">
        {text}
      </span>
      <span className="hero-typing-cursor" aria-hidden="true" />
    </p>
  );
}
