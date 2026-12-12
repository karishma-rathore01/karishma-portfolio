"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { nav, profile } from "@/lib/data";
import { scrollToId, useLenis } from "./SmoothScroll";
import Magnetic from "@/components/ui/Magnetic";

export default function Nav() {
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    nav.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    // allow the menu to close before scrolling on mobile
    setTimeout(() => scrollToId(lenis, id), open ? 350 : 0);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background,backdrop-filter,border-color] duration-500 ${
          scrolled ? "border-b border-ivory/[0.07] bg-ink/70 backdrop-blur-md" : "border-b border-transparent"
        }`}
      >
        <nav aria-label="Primary" className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 md:h-20 md:px-10">
          <a href="#top" onClick={go("top")} className="group flex items-baseline gap-2" aria-label="Karishma Rathore — back to top">
            <span className="display text-2xl">K—R</span>
            <span className="label hidden text-ivory-dim transition-colors group-hover:text-ivory sm:inline">Portfolio</span>
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {nav.map((n, i) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={go(n.id)}
                  aria-current={active === n.id ? "true" : undefined}
                  className={`label relative px-3 py-2 transition-colors ${active === n.id ? "text-ivory" : "text-ivory-dim hover:text-ivory"}`}
                >
                  <span className="mr-1.5 text-[0.6rem] text-accent/70">{String(i + 1).padStart(2, "0")}</span>
                  {n.label}
                  {active === n.id && (
                    <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <Magnetic>
              <a
                href={profile.resume}
                download
                className="label hidden items-center gap-2 rounded-full border border-ivory/20 px-4 py-2.5 transition-colors hover:border-accent hover:text-accent md:inline-flex"
              >
                Résumé <ArrowUpRight size={13} aria-hidden />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 lg:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-ink-2 px-6 pb-10 pt-28 lg:hidden"
          >
            <ul className="space-y-1">
              {nav.map((n, i) => (
                <motion.li
                  key={n.id}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a href={`#${n.id}`} onClick={go(n.id)} className="flex items-baseline gap-4 py-2">
                    <span className="label text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span className="display text-5xl">{n.label}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="label flex flex-wrap gap-x-6 gap-y-3 text-ivory-dim">
              <a href={`mailto:${profile.email}`}>Email</a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href={profile.resume} download>Résumé</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
