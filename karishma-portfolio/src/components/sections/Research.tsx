"use client";

import dynamic from "next/dynamic";
import { FileText } from "lucide-react";
import { publication, profile } from "@/lib/data";
import { Reveal, RevealText } from "@/components/ui/Reveal";

const HomographyLab = dynamic(() => import("@/components/research/HomographyLab"), {
  ssr: false,
  loading: () => <div className="aspect-[16/7] w-full animate-pulse bg-ivory/[0.03]" />,
});

export default function Research() {
  return (
    <section id="research" aria-label="Research and publication" className="relative overflow-hidden border-t border-ivory/[0.07] py-28 md:py-40">
      {/* perspective-grid backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[60%] [perspective:600px]">
        <div className="grid-bg absolute inset-x-[-50%] bottom-0 h-[160%] origin-bottom [transform:rotateX(62deg)] opacity-60 [mask-image:linear-gradient(to_top,black,transparent_80%)]" />
      </div>

      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        {/* masthead */}
        <Reveal className="label flex flex-wrap items-center justify-between gap-4 border-y border-ivory/15 py-3 text-ivory-dim">
          <span>
            <span className="text-accent">05</span>&nbsp;&nbsp;Research &amp; Publication
          </span>
          <span>{publication.journal} — International journal</span>
          <span className="hidden md:inline">Computer Vision</span>
        </Reveal>

        <div className="mt-16 grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="label mb-6 text-accent">Published paper</p>
            <RevealText as="h2" text={"Homography-Based\n*Restricted* Zone\nDetection"} className="display text-[clamp(3rem,8vw,8rem)]" />
            <Reveal className="mt-8 flex items-center gap-3 text-ivory-dim">
              <span className="h-px w-10 bg-ivory/30" />
              <span>{profile.name}</span>
            </Reveal>
          </div>

          <aside className="lg:col-span-4 lg:pt-10">
            <Reveal className="space-y-8 border-l border-ivory/15 pl-6">
              <div>
                <p className="label text-ivory-dim">Published in</p>
                <p className="display mt-2 text-3xl leading-tight">{publication.journal}</p>
                <p className="mt-1 text-sm leading-relaxed text-ivory-dim">{publication.journalFull}</p>
              </div>
              <div>
                <p className="label text-ivory-dim">Keywords</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {publication.keywords.map((k) => (
                    <li key={k} className="label rounded-full border border-ivory/15 px-3 py-1.5 text-[0.625rem]">
                      {k}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </aside>
        </div>

        {/* abstract */}
        <div className="mt-20 grid gap-10 border-t border-ivory/10 pt-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <p className="label flex items-center gap-2 text-ivory-dim">
              <FileText size={13} aria-hidden /> Abstract
            </p>
          </Reveal>
          <Reveal className="lg:col-span-9">
            <p className="display text-[clamp(1.6rem,2.8vw,2.6rem)] leading-[1.15] first-letter:float-left first-letter:mr-3 first-letter:text-[4.2em] first-letter:leading-[0.8] first-letter:text-accent">
              {publication.summary}
            </p>
            <p className="mt-8 max-w-2xl leading-relaxed text-ivory-dim">
              <span className="label mr-2 text-ivory">The principle, in brief —</span>a homography relates two views of the same
              plane. A zone defined once on the ground can be located in any camera perspective, and anything observed in the frame
              can be mapped back and tested against it.
            </p>
          </Reveal>
        </div>

        {/* figure */}
        <div className="mt-20">
          <Reveal className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
            <p className="label text-ivory-dim">
              <span className="text-accent">Fig. 1</span> — Interactive: perspective mapping &amp; zone test
            </p>
            <p className="label text-ivory-dim">x′ = H·x</p>
          </Reveal>
          <Reveal y={40}>
            <div className="border border-ivory/10">
              <HomographyLab />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
