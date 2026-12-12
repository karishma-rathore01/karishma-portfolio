"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { profile } from "@/lib/data";
import Magnetic from "@/components/ui/Magnetic";
import { INTRO_EVENT } from "@/components/layout/Loader";
import { scrollToId, useLenis } from "@/components/layout/SmoothScroll";
import { useIsMobile } from "@/hooks/useMedia";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const mobile = useIsMobile();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-h-char]", { yPercent: 110 });
      gsap.set("[data-h-fade]", { opacity: 0, y: 18 });
      gsap.set("[data-h-rule]", { scaleX: 0 });
    }, el);
    const play = () => {
      ctx.add(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to("[data-h-char]", { yPercent: 0, duration: 1.4, stagger: 0.035 })
          .to("[data-h-rule]", { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, 0.2)
          .to("[data-h-fade]", { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.5);
      });
    };
    if ((window as unknown as { __krIntroDone?: boolean }).__krIntroDone) play();
    else window.addEventListener(INTRO_EVENT, play, { once: true });
    return () => {
      window.removeEventListener(INTRO_EVENT, play);
      ctx.revert();
    };
  }, []);

  const word = (w: string, extra = "") =>
    w.split("").map((c, i) => (
      <span key={i} className="line-mask inline-block">
        <span data-h-char className={`inline-block ${extra}`}>
          {c}
        </span>
      </span>
    ));

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="relative h-[100svh] min-h-[700px] overflow-hidden">
      {/* backdrop */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_75%_45%,#1b2150_0%,#0c0e1b_50%,#07080f_85%)]" />
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_75%_50%,black,transparent_60%)]" />

      {/* 3D scene — its own column on desktop, upper band on mobile */}
      <div aria-hidden className="absolute inset-x-0 top-[16%] h-[20%] sm:top-[12%] sm:h-[30%] lg:inset-y-0 lg:left-auto lg:right-0 lg:top-0 lg:h-full lg:w-[46%]">
        <HeroScene lite={mobile} />
      </div>

      <div className="relative z-[2] mx-auto flex h-full max-w-[1600px] flex-col justify-between px-5 pb-10 pt-24 md:px-10 md:pt-28">
        {/* meta row */}
        <div className="label flex items-start justify-between text-ivory-dim">
          <p data-h-fade className="leading-relaxed">
            <span className="text-accent">●</span>&nbsp; Open to software, data &amp; Python roles
            <br />
            <span className="text-ivory-dim/80">{profile.location}</span>
          </p>
        </div>

        {/* text column */}
        <div className="w-full lg:max-w-[54%]">
          <p data-h-fade className="label mb-5 leading-relaxed text-ivory-dim">
            {profile.title.split(" | ").map((t, i) => (
              <span key={t} className="mr-3 inline-block">
                {i > 0 && <span className="mr-3 text-accent">/</span>}
                {t}
              </span>
            ))}
          </p>

          <h1 id="hero-title" className="display text-[clamp(3.6rem,10.2vw,10.5rem)] leading-[0.84] tracking-[-0.035em] text-ivory">
            <span className="sr-only">Karishma Rathore</span>
            <span aria-hidden className="block">{word("KARISHMA")}</span>
            <span aria-hidden className="block">
              {word("RATHORE")}
              <span className="line-mask inline-block align-top">
                <span data-h-char className="inline-block text-accent">.</span>
              </span>
            </span>
          </h1>

          <div data-h-rule className="my-7 h-px w-full origin-left bg-ivory/20" />

          <p data-h-fade className="display max-w-xl text-[clamp(1.5rem,2.3vw,2.3rem)] leading-[1.1] text-ivory">
            I build <em className="text-accent">intelligent systems</em> that turn complex problems into meaningful solutions.
          </p>

          <div data-h-fade className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(lenis, "work");
                }}
                className="group inline-flex items-center gap-3 rounded-full bg-ivory px-6 py-4 text-sm font-medium text-ink transition-colors hover:bg-accent active:scale-95"
              >
                Explore my work
                <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" aria-hidden />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={profile.resume}
                download
                className="inline-flex items-center gap-3 rounded-full border border-ivory/30 px-6 py-4 text-sm text-ivory transition-colors hover:border-ivory hover:bg-ivory hover:text-ink"
              >
                <Download size={15} aria-hidden />
                Download résumé
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* scroll indicator */}
      <button
        type="button"
        data-h-fade
        onClick={() => scrollToId(lenis, "about")}
        aria-label="Scroll to About section"
        className="label absolute bottom-10 right-10 z-[2] hidden flex-col items-center gap-3 text-ivory-dim lg:flex"
      >
        <span>Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-ivory/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_cubic-bezier(0.76,0,0.24,1)_infinite] bg-accent" />
        </span>
        <ArrowDown size={12} aria-hidden className="sr-only" />
      </button>
      <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  );
}
