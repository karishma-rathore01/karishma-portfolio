"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "@/lib/data";
import SectionHead from "@/components/ui/SectionHead";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-rail]",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 60%", scrub: true } },
      );
      gsap.utils.toArray<HTMLElement>("[data-exp]").forEach((item) => {
        const dot = item.querySelector("[data-dot]");
        gsap.from(item.querySelectorAll("[data-exp-in]"), {
          y: 40,
          opacity: 0,
          duration: 1.1,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: item, start: "top 80%", once: true },
        });
        ScrollTrigger.create({
          trigger: item,
          start: "top 62%",
          onEnter: () => dot?.classList.add("!bg-accent", "!border-accent"),
          onLeaveBack: () => dot?.classList.remove("!bg-accent", "!border-accent"),
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" aria-label="Professional experience" className="relative border-t border-ivory/[0.07] bg-ink-2 py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <SectionHead index="04" label="Experience" title={"Where I've\n*applied* it"} />

        <ol ref={list} className="relative mt-20 md:mt-28">
          <span aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px bg-ivory/10 md:left-[calc(25%+7px)]" />
          <span data-rail aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-accent md:left-[calc(25%+7px)]" />

          {experience.map((e, i) => (
            <li key={e.org} data-exp className="relative grid gap-6 pb-20 pl-10 last:pb-0 md:grid-cols-4 md:gap-0 md:pl-0">
              <div className="md:pr-10 md:text-right">
                <p data-exp-in className="label text-ivory-dim">
                  {String(i + 1).padStart(2, "0")} — {e.role}
                </p>
              </div>
              <span
                data-dot
                aria-hidden
                className="absolute left-0 top-0.5 h-[15px] w-[15px] rounded-full border border-ivory/30 bg-ink-2 transition-colors duration-500 md:left-[25%]"
              />
              <div className="md:col-span-3 md:pl-14">
                <h3 data-exp-in className="display text-[clamp(3rem,7vw,6rem)] leading-[0.9]">
                  {e.org}
                </h3>
                <p data-exp-in className="mt-3 text-lg text-ivory-dim">
                  {e.orgFull}
                </p>
                <ul className="mt-8 grid gap-4 md:grid-cols-3">
                  {e.points.map((pt) => (
                    <li data-exp-in key={pt} className="border-t border-ivory/10 pt-4 text-sm leading-relaxed text-ivory/80">
                      {pt}
                    </li>
                  ))}
                </ul>
                <div data-exp-in className="mt-6 flex flex-wrap gap-2">
                  {e.tags.map((t) => (
                    <span key={t} className="label rounded-full bg-ivory/[0.06] px-3 py-1.5 text-[0.625rem] text-ivory-dim">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
