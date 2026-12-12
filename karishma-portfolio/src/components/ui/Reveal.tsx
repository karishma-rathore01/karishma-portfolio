"use client";

import { useEffect, useRef, type ElementType } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fades + lifts its children into view (staggered for direct children when `stagger` is set). */
export function Reveal({
  children,
  as: Tag = "div",
  className = "",
  delay = 0,
  y = 28,
  stagger,
}: {
  children: React.ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  y?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const targets = stagger ? Array.from(el.children) : el;
    const ctx = gsap.context(() => {
      gsap.from(targets, {
        y,
        opacity: 0,
        duration: 1.1,
        delay,
        stagger: stagger ?? 0,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });
    return () => ctx.revert();
  }, [delay, y, stagger]);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

/**
 * Editorial heading reveal: each word slides up from behind a mask.
 * Words wrapped in *asterisks* render as italic accents.
 */
export function RevealText({
  text,
  as: Tag = "h2",
  className = "",
  wordClassName = "",
  accentClassName = "italic text-accent",
  delay = 0,
  immediate = false,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  wordClassName?: string;
  accentClassName?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const words = el.querySelectorAll("[data-w]");
    const ctx = gsap.context(() => {
      gsap.from(words, {
        yPercent: 115,
        rotate: 4,
        duration: 1.2,
        delay,
        stagger: 0.06,
        ease: "expo.out",
        ...(immediate ? {} : { scrollTrigger: { trigger: el, start: "top 88%", once: true } }),
      });
    });
    return () => ctx.revert();
  }, [delay, immediate]);

  const lines = text.split("\n");
  return (
    <Tag ref={ref} className={className} aria-label={text.replace(/\*/g, "").replace(/\n/g, " ")}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(" ").map((w, wi) => {
            const italic = w.startsWith("*") && w.endsWith("*");
            const clean = w.replace(/\*/g, "");
            return (
              <span key={wi} className="line-mask inline-block align-top">
                <span data-w className={`inline-block origin-bottom-left ${italic ? accentClassName : ""} ${wordClassName}`}>
                  {clean}
                </span>
                {wi < line.split(" ").length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
