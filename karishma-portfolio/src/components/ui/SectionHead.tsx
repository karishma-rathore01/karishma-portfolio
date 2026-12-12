import { RevealText } from "./Reveal";

/** Consistent editorial section header: index, label and a display title. */
export default function SectionHead({
  index,
  label,
  title,
  tone = "dark",
  className = "",
}: {
  index: string;
  label: string;
  title: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  const muted = tone === "dark" ? "text-ivory-dim" : "text-graphite/60";
  return (
    <header className={className}>
      <div className={`label mb-8 flex items-center gap-4 ${muted}`}>
        <span className={tone === "dark" ? "text-accent" : "text-graphite"}>{index}</span>
        <span className={`h-px w-10 ${tone === "dark" ? "bg-ivory/25" : "bg-graphite/30"}`} />
        <span>{label}</span>
      </div>
      <RevealText
        text={title}
        className="display text-[clamp(2.75rem,7vw,6.5rem)]"
        accentClassName={tone === "dark" ? "italic text-accent" : "italic text-[#2f3a8f]"}
      />
    </header>
  );
}
