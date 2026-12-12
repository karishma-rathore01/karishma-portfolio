"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin } from "lucide-react";

const places = [
  { name: "Jaipur", x: 120, y: 120 },
  { name: "Manali", x: 300, y: 70 },
  { name: "Goa", x: 150, y: 270 },
  { name: "Varanasi", x: 330, y: 210 },
];

const flow = ["Query", "REST APIs", "Web scraper", "Merge & rank", "Recommend"];

/** Abstract, travel-inspired mock: pick a sample destination and watch the request flow. */
export default function TravelPreview() {
  const [sel, setSel] = useState(0);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
    const t = setInterval(() => setStep((s) => (s < flow.length ? s + 1 : s)), 380);
    return () => clearInterval(t);
  }, [sel]);

  const contours = useMemo(() => {
    const out: string[] = [];
    const centers = [
      [110, 130],
      [310, 90],
      [300, 230],
    ];
    centers.forEach(([cx, cy], ci) => {
      for (let k = 1; k <= 6; k++) {
        const r = k * 18 + ci * 4;
        let d = "";
        for (let a = 0; a <= 64; a++) {
          const t = (a / 64) * Math.PI * 2;
          const w = 1 + 0.12 * Math.sin(3 * t + k) + 0.06 * Math.cos(5 * t + ci);
          const x = cx + Math.cos(t) * r * w * 1.2;
          const y = cy + Math.sin(t) * r * w * 0.8;
          d += `${a ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
        }
        out.push(d + "Z");
      }
    });
    return out;
  }, []);

  const p = places[sel];

  return (
    <div className="flex h-full flex-col bg-[#e9e3d6] text-graphite">
      <div className="label flex items-center justify-between border-b border-graphite/10 px-4 py-3 text-graphite/60">
        <span>travel_guide</span>
        <span>sample destinations · mockup</span>
      </div>

      <div className="grid flex-1 grid-cols-1 sm:grid-cols-5">
        <div className="relative sm:col-span-3">
          <svg viewBox="0 0 440 340" className="h-full w-full" role="img" aria-label="Abstract terrain map with sample destinations">
            {contours.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="#16161a" strokeOpacity={0.12} strokeWidth="0.8" />
            ))}
            {/* route from previous to current */}
            {places.map((q, i) =>
              i === sel ? null : (
                <line key={q.name} x1={q.x} y1={q.y} x2={p.x} y2={p.y} stroke="#16161a" strokeOpacity="0.15" strokeDasharray="2 4" />
              ),
            )}
            {places.map((q, i) => (
              <g
                key={q.name}
                role="button"
                tabIndex={0}
                aria-label={`Show sample recommendation for ${q.name}`}
                onClick={() => setSel(i)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel(i)}
                className="cursor-pointer outline-none"
                data-cursor="Select"
              >
                <circle cx={q.x} cy={q.y} r="18" fill="transparent" />
                {i === sel && (
                  <motion.circle
                    cx={q.x}
                    cy={q.y}
                    r="22"
                    fill="none"
                    stroke="#16161a"
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                    initial={{ scale: 0.2, opacity: 1 }}
                    animate={{ scale: 1, opacity: 0 }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  />
                )}
                <circle cx={q.x} cy={q.y} r={i === sel ? 6 : 4} fill={i === sel ? "#16161a" : "#e9e3d6"} stroke="#16161a" strokeWidth="1.5" />
                <text x={q.x + 12} y={q.y + 4} fontSize="11" fontFamily="ui-monospace, monospace" letterSpacing="1" fill="#16161a" opacity={i === sel ? 1 : 0.55}>
                  {q.name.toUpperCase()}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="flex flex-col border-t border-graphite/10 p-4 sm:col-span-2 sm:border-l sm:border-t-0">
          <p className="label text-graphite/50">Request flow</p>
          <ol className="mt-3 space-y-1.5">
            {flow.map((f, i) => (
              <li key={f} className="flex items-center gap-3 text-sm">
                <span className={`h-2 w-2 rounded-full transition-colors duration-300 ${i < step ? "bg-graphite" : "border border-graphite/30"}`} />
                <span className={`transition-opacity duration-300 ${i < step ? "opacity-100" : "opacity-35"}`}>{f}</span>
              </li>
            ))}
          </ol>
          <AnimatePresence mode="wait">
            {step >= flow.length && (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-auto border-t border-graphite/15 pt-3"
              >
                <p className="display flex items-center gap-2 text-2xl">
                  <MapPin size={16} aria-hidden /> {p.name}
                </p>
                <ul className="label mt-2 space-y-1 text-[0.6rem] text-graphite/60">
                  <li>· Live info — via API</li>
                  <li>· Attractions — via scraping</li>
                  <li>· Personalised to the query</li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
