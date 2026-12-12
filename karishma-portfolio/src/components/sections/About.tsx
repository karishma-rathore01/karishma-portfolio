"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin, GraduationCap } from "lucide-react";
import { profile } from "@/lib/data";
import SectionHead from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { v: "7.34", l: "CGPA · B.Tech Computer Science" },
  { v: "03", l: "Projects on GitHub" },
  { v: "02", l: "Industry internships · NTPC & SECL" },
  { v: "01", l: "Published paper · IJRASET" },
];

export default function About() {
  const para = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = para.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-word]"),
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const highlight = new Set(["Python", "development,", "computer", "vision", "data", "analytics.", "intelligent", "systems", "meaningful", "insights."]);

  return (
    <section id="about" aria-label="About" className="relative border-t border-ivory/[0.07] py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead index="01" label="About" title={"Engineer,\n*curious* by\ndefault"} />
          </div>

          <div className="lg:col-span-8 lg:pt-24">
            <p ref={para} className="display text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[1.08]">
              {profile.intro.split(" ").map((w, i) => (
                <span key={i} data-word className={highlight.has(w) ? "italic text-accent" : ""}>
                  {w}{" "}
                </span>
              ))}
            </p>

            <Reveal className="mt-14 grid gap-6 border-t border-ivory/10 pt-8 sm:grid-cols-2" stagger={0.1}>
              <div className="flex gap-4">
                <MapPin size={18} className="mt-1 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="label text-ivory-dim">Based in</p>
                  <p className="mt-2 text-lg">{profile.location}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <GraduationCap size={18} className="mt-1 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="label text-ivory-dim">Education</p>
                  <p className="mt-2 text-lg">B.Tech in Computer Science</p>
                  <p className="text-sm text-ivory-dim">Shri Shankaracharya Technical Campus, Bhilai · Graduated May 2026</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* arch composition with stats */}
        <div className="relative mt-28 grid items-center gap-10 md:grid-cols-[1fr_minmax(260px,340px)_1fr] md:gap-0">
          <Reveal as="dl" stagger={0.12} className="order-2 grid grid-cols-2 gap-8 md:order-1 md:grid-cols-1 md:gap-24 md:pr-10">
            {stats.slice(0, 2).map((s) => (
              <Stat key={s.l} {...s} side="left" />
            ))}
          </Reveal>

          <Reveal y={60} className="order-1 mx-auto w-full max-w-[340px] md:order-2">
            <div className="relative aspect-[3/4.2] overflow-hidden rounded-t-full border border-ivory/15 bg-[linear-gradient(180deg,#c9d4ff_0%,#6f86e6_38%,#26306a_75%,#0c0e1b_100%)] p-8 shadow-[0_60px_120px_-40px_rgba(111,134,230,0.45)]">
              <div aria-hidden className="grid-bg absolute inset-0 opacity-25 mix-blend-overlay" />
              <div className="relative flex h-full flex-col justify-end text-ivory">
                <p className="label text-ivory/70">Why me</p>
                <p className="display mt-3 text-[2.4rem] leading-[0.98]">
                  Vision, data <em>&amp;</em> Python — built for the real world.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-ivory/75">
                  From an operational ANPR module at NTPC to published computer-vision research.
                </p>
                <p className="display mt-6 text-3xl italic text-ivory/90">Karishma</p>
              </div>
            </div>
          </Reveal>

          <Reveal as="dl" stagger={0.12} className="order-3 grid grid-cols-2 gap-8 md:grid-cols-1 md:gap-24 md:pl-10">
            {stats.slice(2).map((s) => (
              <Stat key={s.l} {...s} side="right" />
            ))}
          </Reveal>
        </div>

      </div>
    </section>
  );
}

function Stat({ v, l, side }: { v: string; l: string; side: "left" | "right" }) {
  return (
    <div className={`group relative flex flex-col ${side === "left" ? "md:items-end md:text-right" : ""}`}>
      <span
        aria-hidden
        className={`absolute top-1/2 hidden h-px w-10 bg-ivory/25 md:block ${side === "left" ? "-right-10" : "-left-10"}`}
      />
      <dd className="display order-1 text-[clamp(3.5rem,6vw,6rem)] leading-none transition-colors duration-500 group-hover:text-accent">{v}</dd>
      <dt className="label order-2 mt-3 max-w-[15rem] leading-relaxed text-ivory-dim">{l}</dt>
    </div>
  );
}
