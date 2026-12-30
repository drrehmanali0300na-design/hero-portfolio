"use client";

import { useEffect } from "react";

/**
 * Global, lightweight reveal-on-scroll engine.
 * Any element with a `data-reveal` attribute fades/slides in once when it
 * enters the viewport. A `data-reveal-delay` attribute (ms) staggers items.
 */
export default function RevealFX() {
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    for (const el of elements) {
      const delay = el.getAttribute("data-reveal-delay");
      if (delay) el.style.transitionDelay = `${delay}ms`;
      observer.observe(el);
    }

    // 3D tilt on project cards (desktop pointers only, respects reduced motion).
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];
    if (fine && !reduced) {
      document.querySelectorAll<HTMLElement>(".project-card").forEach((card) => {
        const move = (e: MouseEvent) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(950px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-8px)`;
        };
        const leave = () => { card.style.transform = ""; };
        card.addEventListener("mousemove", move);
        card.addEventListener("mouseleave", leave);
        cleanups.push(() => { card.removeEventListener("mousemove", move); card.removeEventListener("mouseleave", leave); });
      });
    }

    return () => { observer.disconnect(); cleanups.forEach((fn) => fn()); };
  }, []);

  return null;
}
