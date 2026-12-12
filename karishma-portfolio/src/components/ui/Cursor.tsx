"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

/**
 * Two-part cursor: a precise dot and a trailing ring.
 * Elements can set data-cursor="Label" to expand the ring with a label,
 * or any link/button to get a subtle hover state.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");

    const xDot = gsap.quickTo(dot.current, "x", { duration: 0.08, ease: "power3" });
    const yDot = gsap.quickTo(dot.current, "y", { duration: 0.08, ease: "power3" });
    const xRing = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3" });
    const yRing = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3" });

    let visible = false;
    const move = (e: PointerEvent) => {
      if (!visible) {
        visible = true;
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 });
      }
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button, input, textarea, [role='button']");
      const custom = t?.dataset.cursor ?? "";
      setLabel(custom);
      const isText = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA");
      gsap.to(ring.current, {
        scale: custom ? 2.6 : t ? (isText ? 0.4 : 1.6) : 1,
        backgroundColor: custom ? "rgba(147,169,255,1)" : "rgba(147,169,255,0)",
        borderColor: custom ? "rgba(147,169,255,1)" : t ? "rgba(147,169,255,0.9)" : "rgba(236,230,218,0.45)",
        duration: 0.35,
        ease: "power3.out",
      });
      gsap.to(dot.current, { scale: custom ? 0 : 1, duration: 0.2 });
    };
    const leave = () => {
      visible = false;
      gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.addEventListener("pointerleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div aria-hidden style={{ display: enabled ? undefined : "none" }}>
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[200] -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full border opacity-0 mix-blend-normal"
        style={{ borderColor: "rgba(236,230,218,0.45)" }}
      >
        <span className="font-mono text-[5px] font-medium uppercase tracking-[0.15em] text-ink">{label}</span>
      </div>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[201] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-accent opacity-0"
      />
    </div>
  );
}
