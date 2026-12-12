"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";

/** Deterministic pseudo-random sequence so the mock renders identically on server and client. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

/** Dashboard-style mock of the crime analytics project. Values are synthetic placeholders, not project data. */
export default function CrimePreview() {
  const [view, setView] = useState<"trend" | "hotspot">("trend");
  const [hover, setHover] = useState<number | null>(null);

  const { series, grid, cats } = useMemo(() => {
    const r = seeded(42);
    const series = MONTHS.map((_, i) => 0.35 + 0.25 * Math.sin(i / 1.8) + r() * 0.25);
    const grid = Array.from({ length: 8 * 14 }, (_, i) => {
      const x = i % 14;
      const y = Math.floor(i / 14);
      const d1 = Math.hypot(x - 4, y - 3);
      const d2 = Math.hypot(x - 10, y - 5);
      return Math.min(1, Math.exp(-d1 / 2.2) + 0.8 * Math.exp(-d2 / 1.8) + r() * 0.12);
    });
    const cats = ["Cat. A", "Cat. B", "Cat. C", "Cat. D", "Cat. E"].map((c) => ({ c, v: 0.3 + r() * 0.7 })).sort((a, b) => b.v - a.v);
    return { series, grid, cats };
  }, []);

  const W = 400;
  const H = 150;
  const pts = series.map((v, i) => [20 + (i * (W - 40)) / (series.length - 1), H - 15 - v * (H - 35)] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${path} L${pts[pts.length - 1][0]} ${H - 15} L${pts[0][0]} ${H - 15} Z`;

  return (
    <div className="flex h-full flex-col bg-[#0b0d1a] text-ivory">
      <div className="label flex items-center justify-between border-b border-ivory/10 px-4 py-3 text-ivory-dim">
        <span>crime_data_dashboard</span>
        <span>sample data · mockup</span>
      </div>

      <div className="grid flex-1 grid-cols-3 gap-px bg-ivory/10">
        {/* main chart */}
        <div className="col-span-3 flex flex-col bg-[#0b0d1a] p-4 sm:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <p className="label text-ivory-dim">{view === "trend" ? "Incidents over time" : "Regional hotspot grid"}</p>
            <div role="tablist" aria-label="Dashboard view" className="flex rounded-full border border-ivory/15 p-0.5">
              {(["trend", "hotspot"] as const).map((v) => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={`label rounded-full px-3 py-1 text-[0.6rem] transition-colors ${view === v ? "bg-ivory text-ink" : "text-ivory-dim"}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex-1">
            {view === "trend" ? (
              <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" onMouseLeave={() => setHover(null)} role="img" aria-label="Sample trend line chart">
                {[0, 1, 2, 3].map((i) => (
                  <line key={i} x1="20" x2={W - 20} y1={20 + i * 38} y2={20 + i * 38} stroke="#ece6da" strokeOpacity="0.07" />
                ))}
                <motion.path d={area} fill="#93a9ff" fillOpacity="0.08" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
                <motion.path
                  d={path}
                  fill="none"
                  stroke="#93a9ff"
                  strokeWidth="1.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                />
                {pts.map(([x, y], i) => (
                  <g key={i}>
                    <rect x={x - 15} y="0" width="30" height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
                    <circle cx={x} cy={y} r={hover === i ? 4 : 2} fill={hover === i ? "#93a9ff" : "#ece6da"} />
                    <text x={x} y={H - 2} textAnchor="middle" fontSize="8" fill="#a8a398" fontFamily="ui-monospace, monospace">
                      {MONTHS[i]}
                    </text>
                  </g>
                ))}
                {hover !== null && <line x1={pts[hover][0]} x2={pts[hover][0]} y1="10" y2={H - 15} stroke="#93a9ff" strokeOpacity="0.4" strokeDasharray="2 3" />}
              </svg>
            ) : (
              <div className="grid h-full grid-cols-[repeat(14,1fr)] gap-[3px]" role="img" aria-label="Sample hotspot heatmap">
                {grid.map((v, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (i % 14) * 0.015 + Math.floor(i / 14) * 0.02 }}
                    className="rounded-[2px]"
                    style={{ background: v > 0.7 ? "#ff5a3c" : v > 0.45 ? "#93a9ff" : `rgba(236,230,218,${0.05 + v * 0.3})` }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* side panel */}
        <div className="col-span-3 hidden flex-col gap-3 bg-[#0b0d1a] p-4 sm:col-span-1 sm:flex">
          <p className="label text-ivory-dim">By category</p>
          <div className="flex flex-1 flex-col justify-around">
            {cats.map((c, i) => (
              <div key={c.c}>
                <div className="label mb-1 flex justify-between text-[0.6rem] text-ivory-dim">
                  <span>{c.c}</span>
                </div>
                <div className="h-1.5 bg-ivory/10">
                  <motion.div
                    className={i === 0 ? "h-full bg-accent" : "h-full bg-ivory/60"}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${c.v * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="label border-t border-ivory/10 pt-3 text-[0.6rem] leading-relaxed text-ivory-dim">
            Pipeline · clean → transform → visualise
          </div>
        </div>
      </div>
    </div>
  );
}
