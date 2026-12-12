import { Award } from "lucide-react";
import { certifications, education } from "@/lib/data";
import SectionHead from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";

export default function Education() {
  return (
    <section id="education" aria-label="Education and certifications" className="relative border-t border-ivory/[0.07] bg-ink-2 py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <SectionHead index="06" label="Education & certifications" title={"Foundations,\n*formally*"} />

        <div className="mt-20 grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="label mb-4 text-ivory-dim">Education</p>
            <Reveal as="ul" stagger={0.08} className="border-t border-ivory/10">
              {education.map((e, i) => (
                <li
                  key={e.degree}
                  className="group grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-1 border-b border-ivory/10 py-7 transition-colors hover:bg-ivory/[0.02] md:grid-cols-[3rem_1fr_auto_auto] md:gap-x-10"
                >
                  <span className="label text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="display text-[clamp(1.8rem,3vw,2.75rem)] leading-tight transition-transform duration-500 group-hover:translate-x-2">
                      {e.degree}
                    </p>
                    <p className="mt-1 text-sm text-ivory-dim">{e.school}</p>
                  </div>
                  <span className="label col-start-2 text-ivory-dim md:col-start-auto">{e.year}</span>
                  <span className="display col-start-2 text-2xl md:col-start-auto">{e.score}</span>
                </li>
              ))}
            </Reveal>
          </div>

          <div className="lg:col-span-4">
            <p className="label mb-4 text-ivory-dim">Certifications</p>
            <Reveal as="ul" stagger={0.08} className="space-y-3">
              {certifications.map((c) => (
                <li key={c.name} className="flex gap-4 border border-ivory/10 p-5 transition-colors hover:border-accent/50">
                  <Award size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <div>
                    <p className="text-lg leading-snug">{c.name}</p>
                    <p className="label mt-2 text-[0.625rem] text-ivory-dim">{c.issuer}</p>
                  </div>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
