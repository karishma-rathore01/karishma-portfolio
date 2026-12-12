"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { profile } from "@/lib/data";
import { scrollToId, useLenis } from "./SmoothScroll";

export default function Footer() {
  const lenis = useLenis();
  const [time, setTime] = useState("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);

  return (
    <footer className="border-t border-ivory/[0.07]">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <p aria-hidden className="display select-none overflow-hidden whitespace-nowrap pt-10 text-center text-[clamp(3rem,15.5vw,16rem)] leading-[0.8] text-ivory/[0.06]">
          Karishma Rathore
        </p>
        <div className="label flex flex-col gap-4 border-t border-ivory/10 py-6 text-ivory-dim md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Bhilai, IN · {time ? `${time} IST` : "IST"}</span>
          <button type="button" onClick={() => scrollToId(lenis, "top")} className="flex items-center gap-2 self-start transition-colors hover:text-accent md:self-auto">
            Back to top <ArrowUp size={12} aria-hidden />
          </button>
        </div>
      </div>
    </footer>
  );
}
