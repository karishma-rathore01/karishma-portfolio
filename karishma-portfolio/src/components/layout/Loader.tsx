"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

export const INTRO_EVENT = "kr:intro-done";

/** Short opening sequence: a counter, a hairline and a curtain lift. */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const done = () => {
      (window as unknown as { __krIntroDone?: boolean }).__krIntroDone = true;
      window.dispatchEvent(new Event(INTRO_EVENT));
      setGone(true);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    const state = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.style.overflow = "";
        done();
      },
    });
    tl.to(state, {
      v: 100,
      duration: 1.6,
      ease: "power2.inOut",
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(state.v)).padStart(3, "0");
      },
    })
      .to(bar.current, { scaleX: 1, duration: 1.6, ease: "power2.inOut" }, 0)
      .from("[data-ld]", { yPercent: 110, duration: 1, stagger: 0.08, ease: "expo.out" }, 0.1)
      .to("[data-ld]", { yPercent: -110, duration: 0.7, stagger: 0.04, ease: "expo.in" }, "+=0.1")
      .to(root.current, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, "-=0.3")
      .add(() => window.dispatchEvent(new Event(INTRO_EVENT)), "-=0.6");
    return () => {
      tl.kill();
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading portfolio"
      aria-hidden={gone}
      className="fixed inset-0 z-[150] flex flex-col justify-between bg-ink-2 px-6 py-8 md:px-12"
      style={{ clipPath: "inset(0 0 0% 0)", display: gone ? "none" : undefined }}
    >
      <div className="label flex justify-between text-ivory-dim">
        <span className="line-mask">
          <span data-ld className="inline-block">Karishma Rathore</span>
        </span>
        <span className="line-mask">
          <span data-ld className="inline-block">Portfolio — 2026</span>
        </span>
      </div>
      <div className="flex items-end justify-between gap-6">
        <div className="display text-[clamp(3rem,12vw,11rem)] leading-none">
          <span className="line-mask">
            <span data-ld className="inline-block">
              <span ref={count}>000</span>
            </span>
          </span>
        </div>
        <div className="label line-mask max-w-[16rem] text-right text-ivory-dim">
          <span data-ld className="inline-block">
            Computer vision · Data · Python
          </span>
        </div>
      </div>
      <div ref={bar} className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-accent" />
    </div>
  );
}
