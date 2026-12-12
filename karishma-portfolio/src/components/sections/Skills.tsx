"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { MousePointer2 } from "lucide-react";
import { skillGroups, skills, type SkillGroupId } from "@/lib/data";
import SectionHead from "@/components/ui/SectionHead";
import { Reveal } from "@/components/ui/Reveal";
import { useIsMobile } from "@/hooks/useMedia";

const SkillsScene = dynamic(() => import("@/components/three/SkillsScene"), { ssr: false });

export default function Skills() {
  const [active, setActive] = useState<string | null>(null);
  const [filter, setFilter] = useState<SkillGroupId | null>(null);
  const mobile = useIsMobile();

  const activeSkill = useMemo(() => skills.find((s) => s.name === active) ?? null, [active]);
  const groupLabel = (id: SkillGroupId) => skillGroups.find((g) => g.id === id)?.label ?? "";

  return (
    <section id="skills" aria-label="Technical skills" className="relative bg-paper text-graphite">
      <div className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <SectionHead index="02" label="Technical skills" title={"The stack,\n*in* *my* *hands*"} tone="light" className="lg:col-span-7" />
          <Reveal className="lg:col-span-5">
            <p className="max-w-md text-lg leading-relaxed text-graphite/70">
              No progress bars, no invented percentages. Each node below is a résumé-verified skill, connected to the tools it
              was used alongside. Hover a node — or a name in the index — to see where it was applied.
            </p>
          </Reveal>
        </div>

        {/* group filters */}
        <div role="group" aria-label="Filter skills by category" className="mt-14 flex flex-wrap gap-2">
          <FilterChip label="All" active={filter === null} onClick={() => setFilter(null)} />
          {skillGroups.map((g) => (
            <FilterChip key={g.id} label={g.label} active={filter === g.id} onClick={() => setFilter(filter === g.id ? null : g.id)} />
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* constellation */}
          {!mobile && (
            <div className="relative h-[600px] overflow-hidden rounded-[2px] border border-graphite/10 bg-paper-2/40 lg:col-span-12">
              <SkillsScene active={active} filter={filter} onHover={setActive} />
              <p className="label pointer-events-none absolute left-5 top-5 flex items-center gap-2 text-graphite/50">
                <MousePointer2 size={12} aria-hidden /> Drag to tilt · hover a node
              </p>
              <AnimatePresence mode="wait">
                {activeSkill && (
                  <motion.div
                    key={activeSkill.name}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute bottom-5 left-5 right-5 max-w-md border-l-2 border-[#2f3a8f] bg-paper/90 p-5 backdrop-blur"
                    aria-live="polite"
                  >
                    <p className="label text-graphite/50">{groupLabel(activeSkill.group)}</p>
                    <p className="display mt-1 text-3xl">{activeSkill.name}</p>
                    <p className="mt-2 text-sm leading-relaxed text-graphite/75">{activeSkill.note}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* accessible index — also the primary view on mobile */}
          <div className={mobile ? "" : "lg:col-span-12"}>
            <ul className="divide-y divide-graphite/10 border-y border-graphite/10 md:grid md:grid-cols-2 md:gap-x-10 md:divide-y-0 xl:grid-cols-3">
              {skillGroups.map((g) => {
                const members = skills.filter((s) => s.group === g.id);
                const dim = filter && filter !== g.id;
                return (
                  <li key={g.id} className={`py-5 transition-opacity duration-300 md:border-b md:border-graphite/10 ${dim ? "opacity-30" : ""}`}>
                    <p className="label mb-2 text-graphite/50">{g.label}</p>
                    <div className="flex flex-wrap gap-x-1 gap-y-1">
                      {members.map((s) => (
                        <button
                          key={s.name}
                          type="button"
                          onMouseEnter={() => setActive(s.name)}
                          onMouseLeave={() => setActive(null)}
                          onFocus={() => setActive(s.name)}
                          onBlur={() => setActive(null)}
                          onClick={() => setActive(active === s.name ? null : s.name)}
                          aria-pressed={active === s.name}
                          className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                            active === s.name ? "bg-graphite text-accent" : "hover:bg-graphite/[0.07]"
                          }`}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                    {mobile && activeSkill?.group === g.id && (
                      <p className="mt-3 border-l-2 border-[#2f3a8f] pl-3 text-sm leading-relaxed text-graphite/75" aria-live="polite">
                        {activeSkill.note}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

      </div>
    </section>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`label rounded-full border px-4 py-2.5 transition-colors ${
        active ? "border-graphite bg-graphite text-paper" : "border-graphite/20 hover:border-graphite"
      }`}
    >
      {label}
    </button>
  );
}
