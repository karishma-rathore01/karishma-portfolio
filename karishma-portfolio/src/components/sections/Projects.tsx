"use client";

import dynamic from "next/dynamic";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { projects, type Project } from "@/lib/data";
import SectionHead from "@/components/ui/SectionHead";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import TiltCard from "@/components/ui/TiltCard";
import Magnetic from "@/components/ui/Magnetic";

const previews: Record<string, React.ComponentType> = {
  anpr: dynamic(() => import("@/components/projects/AnprPreview")),
  crime: dynamic(() => import("@/components/projects/CrimePreview")),
  travel: dynamic(() => import("@/components/projects/TravelPreview")),
};

export default function Projects() {
  return (
    <section id="work" aria-label="Featured projects" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <SectionHead index="03" label="Featured projects" title={"Selected\n*work*"} className="lg:col-span-7" />
          <Reveal className="lg:col-span-5">
            <p className="max-w-md text-lg leading-relaxed text-ivory-dim">
              Three projects, three disciplines — computer vision, data analytics and API-driven applications. Every preview is
              an interactive illustration of how the project works; source code lives on GitHub.
            </p>
          </Reveal>
        </div>

        <div className="mt-24 space-y-36 md:mt-32 md:space-y-48">
          {projects.map((p, i) => (
            <ProjectBlock key={p.id} p={p} flip={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectBlock({ p, flip }: { p: Project; flip: boolean }) {
  const Preview = previews[p.id];
  return (
    <article aria-labelledby={`proj-${p.id}`} className="relative">
      {/* header */}
      <div className="grid gap-6 border-t border-ivory/10 pt-6 lg:grid-cols-12">
        <div className="label flex items-center gap-3 text-ivory-dim lg:col-span-3">
          <span className="text-accent">P—{p.index}</span>
          <span className="h-px w-8 bg-ivory/20" />
          <span>{p.short}</span>
        </div>
        <div className="lg:col-span-9">
          <RevealText as="h3" text={p.title} className="display text-[clamp(2.4rem,5.5vw,5.5rem)]" />
          <span id={`proj-${p.id}`} className="sr-only">
            {p.title}
          </span>
          <Reveal className="mt-6 flex flex-wrap items-center gap-2">
            {p.stack.map((s) => (
              <span key={s} className="label rounded-full border border-ivory/15 px-3 py-1.5 text-ivory-dim">
                {s}
              </span>
            ))}
          </Reveal>
        </div>
      </div>

      {/* body */}
      <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <Reveal className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`} y={50}>
          <TiltCard className="aspect-[4/3.4] sm:aspect-[16/11]">
            <div className="h-full w-full overflow-hidden rounded-[3px] border border-ivory/10 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
              <Preview />
            </div>
          </TiltCard>
        </Reveal>

        <div className={`flex flex-col gap-10 lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
          <Reveal>
            <p className="label mb-3 text-ivory-dim">Overview</p>
            <p className="display text-[1.75rem] leading-[1.15]">{p.overview}</p>
          </Reveal>
          <Reveal>
            <p className="label mb-3 text-ivory-dim">Problem solved</p>
            <p className="leading-relaxed text-ivory/80">{p.problem}</p>
          </Reveal>
          <Reveal>
            <p className="label mb-4 text-ivory-dim">Implementation</p>
            <ol className="space-y-3">
              {p.implementation.map((step, i) => (
                <li key={step} className="flex gap-4 border-b border-ivory/[0.07] pb-3 text-sm leading-relaxed text-ivory/80">
                  <span className="label pt-0.5 text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {step}
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="flex flex-wrap items-center justify-between gap-6">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {p.capabilities.map((c) => (
                <li key={c} className="label text-[0.625rem] text-ivory-dim">
                  + {c}
                </li>
              ))}
            </ul>
            <Magnetic>
              <a
                href={p.repo}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Code"
                className="group inline-flex items-center gap-3 rounded-full border border-ivory/25 py-3 pl-4 pr-5 text-sm transition-colors hover:border-accent hover:bg-accent hover:text-ink"
              >
                <GithubIcon size={16} />
                View repository
                <ArrowUpRight size={15} className="transition-transform group-hover:rotate-45" aria-hidden />
                <span className="sr-only">for {p.title} on GitHub (opens in new tab)</span>
              </a>
            </Magnetic>
          </Reveal>
        </div>
      </div>
    </article>
  );
}
