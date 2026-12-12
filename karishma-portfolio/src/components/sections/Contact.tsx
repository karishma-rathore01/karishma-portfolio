"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Download, Mail } from "lucide-react";
import { profile } from "@/lib/data";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import Magnetic from "@/components/ui/Magnetic";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";

const links = [
  { href: profile.linkedin, label: "LinkedIn", sub: "in/karishma-rathore", icon: <LinkedinIcon size={18} />, external: true },
  { href: profile.github, label: "GitHub", sub: "karishma-rathore01", icon: <GithubIcon size={18} />, external: true },
  { href: profile.resume, label: "Résumé", sub: "PDF download", icon: <Download size={18} aria-hidden />, download: true },
];

export default function Contact() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = profile.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
  };

  return (
    <section id="contact" aria-label="Contact" className="relative overflow-hidden border-t border-ivory/[0.07] pb-24 pt-28 md:pb-32 md:pt-40">
      <div aria-hidden className="pointer-events-none absolute -right-[20vw] top-0 h-[60vw] w-[60vw] rounded-full bg-accent/[0.06] blur-[120px]" />

      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <p className="label mb-10 flex items-center gap-4 text-ivory-dim">
          <span className="text-accent">07</span>
          <span className="h-px w-10 bg-ivory/25" />
          Contact
        </p>

        <RevealText as="h2" text={"Have a problem\n*worth* solving?"} className="display text-[clamp(3.4rem,10vw,11rem)] leading-[0.88]" />
        <Reveal>
          <p className="display mt-6 text-[clamp(1.6rem,3vw,2.8rem)] text-ivory-dim">Let&apos;s build something meaningful.</p>
        </Reveal>

        <div className="mt-20 grid gap-14 border-t border-ivory/10 pt-12 lg:grid-cols-2 lg:gap-20">
          {/* email */}
          <Reveal>
            <p className="label mb-6 flex items-center gap-2 text-ivory-dim">
              <Mail size={13} aria-hidden /> Write directly
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="display block break-all text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.05] underline decoration-ivory/25 decoration-1 underline-offset-[10px] transition-colors hover:text-accent hover:decoration-accent"
            >
              {profile.email}
            </a>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a
                  href={`mailto:${profile.email}`}
                  className="group inline-flex items-center gap-3 rounded-full bg-ivory px-6 py-4 text-sm font-medium text-ink transition-colors hover:bg-accent"
                >
                  Send an email
                  <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                </a>
              </Magnetic>
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-3 rounded-full border border-ivory/30 px-6 py-4 text-sm transition-colors hover:border-accent hover:text-accent"
              >
                {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                {copied ? "Copied" : "Copy email"}
              </button>
              <span role="status" aria-live="polite" className="sr-only">
                <AnimatePresence>{copied && <motion.span>Email address copied</motion.span>}</AnimatePresence>
              </span>
            </div>
          </Reveal>

          {/* links */}
          <div>
            <p className="label mb-6 text-ivory-dim">Find me elsewhere</p>
            <Reveal as="ul" stagger={0.06} className="border-t border-ivory/10">
            {links.map((l) => (
              <li key={l.label} className="border-b border-ivory/10">
                <a
                  href={l.href}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  {...(l.download ? { download: true } : {})}
                  className="group flex items-center justify-between gap-6 py-6"
                >
                  <span className="flex items-center gap-5">
                    <span className="text-ivory-dim transition-colors group-hover:text-accent">{l.icon}</span>
                    <span className="display text-4xl transition-transform duration-500 group-hover:translate-x-2">{l.label}</span>
                  </span>
                  <span className="label flex items-center gap-3 text-ivory-dim">
                    <span className="hidden sm:inline">{l.sub}</span>
                    <ArrowUpRight size={15} className="transition-transform duration-500 group-hover:rotate-45 group-hover:text-accent" aria-hidden />
                  </span>
                  {l.external && <span className="sr-only">(opens in new tab)</span>}
                </a>
              </li>
            ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
