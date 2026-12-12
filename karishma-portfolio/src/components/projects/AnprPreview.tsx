"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const stages = [
  { k: "Input", d: "Raw frame from the camera feed." },
  { k: "Preprocess", d: "Greyscale, contrast normalisation and noise suppression." },
  { k: "Localise", d: "Edge and contour analysis isolate the plate region." },
  { k: "Segment", d: "The plate is split into individual characters." },
  { k: "OCR", d: "Tesseract converts each glyph into text." },
];

const PLATE = "CG 07 AB 4821";

/** Illustrative walkthrough of the ANPR pipeline stages, rendered in SVG. */
export default function AnprPreview() {
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !visible) return;
    const t = setInterval(() => setStage((s) => (s + 1) % stages.length), 2600);
    return () => clearInterval(t);
  }, [auto, visible]);

  const filter = stage === 0 ? undefined : stage === 1 ? "url(#anpr-gray)" : "url(#anpr-edge)";

  return (
    <div ref={root} className="flex h-full flex-col bg-[#0b0d1a]">
      <div className="label flex items-center justify-between border-b border-ivory/10 px-4 py-3 text-ivory-dim">
        <span>anpr / pipeline</span>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> illustrative frame
        </span>
      </div>

      <div className="relative flex-1">
        <svg viewBox="0 0 640 380" className="h-full w-full" role="img" aria-label={`ANPR pipeline stage: ${stages[stage].k}`}>
          <defs>
            <filter id="anpr-gray">
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer>
                <feFuncR type="linear" slope="1.5" intercept="-0.2" />
                <feFuncG type="linear" slope="1.5" intercept="-0.2" />
                <feFuncB type="linear" slope="1.5" intercept="-0.2" />
              </feComponentTransfer>
            </filter>
            <filter id="anpr-edge">
              <feColorMatrix type="saturate" values="0" />
              <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" />
              <feComponentTransfer>
                <feFuncR type="linear" slope="3" />
                <feFuncG type="linear" slope="3" />
                <feFuncB type="linear" slope="3" />
              </feComponentTransfer>
            </filter>
            <linearGradient id="anpr-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5b6470" />
              <stop offset="1" stopColor="#2a2f36" />
            </linearGradient>
            <radialGradient id="anpr-vig" cx="0.5" cy="0.45" r="0.7">
              <stop offset="0.5" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.75" />
            </radialGradient>
          </defs>

          {/* scene */}
          <g filter={filter} style={{ transition: "filter .4s" }}>
            <rect width="640" height="380" fill="#22252b" />
            <rect y="270" width="640" height="110" fill="#1a1c20" />
            {[...Array(9)].map((_, i) => (
              <rect key={i} x={i * 80 - 10} y="318" width="44" height="5" fill="#3b3f46" />
            ))}
            {/* vehicle rear */}
            <path d="M170 120 Q180 70 250 62 L390 62 Q460 70 470 120 L488 190 L488 292 Q488 304 476 304 L164 304 Q152 304 152 292 L152 190 Z" fill="url(#anpr-body)" />
            <path d="M200 120 Q210 84 258 80 L382 80 Q430 84 440 120 L446 150 L194 150 Z" fill="#14171b" />
            <rect x="160" y="176" width="70" height="26" rx="4" fill="#a83a2c" />
            <rect x="410" y="176" width="70" height="26" rx="4" fill="#a83a2c" />
            <rect x="152" y="258" width="336" height="18" fill="#1c1f24" />
            {/* plate */}
            <rect x="240" y="212" width="160" height="38" rx="3" fill="#ebe6d8" stroke="#111" strokeWidth="2" />
            <text x="320" y="238" textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="16" fill="#111" letterSpacing="0.5" textLength="140" lengthAdjust="spacingAndGlyphs">
              {PLATE}
            </text>
          </g>
          {stage === 0 && <rect width="640" height="380" fill="url(#anpr-vig)" />}

          {/* overlays */}
          <AnimatePresence>
            {stage >= 2 && (
              <motion.g key="box" initial={{ opacity: 0, scale: 1.3 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ transformOrigin: "320px 231px" }}>
                <rect x="232" y="204" width="176" height="54" fill="none" stroke="#93a9ff" strokeWidth="1.5" strokeDasharray="4 4" />
                {[
                  [232, 204, 1, 1],
                  [408, 204, -1, 1],
                  [232, 258, 1, -1],
                  [408, 258, -1, -1],
                ].map(([x, y, dx, dy], i) => (
                  <path key={i} d={`M${x} ${y + 12 * dy} L${x} ${y} L${x + 12 * dx} ${y}`} stroke="#93a9ff" strokeWidth="3" fill="none" />
                ))}
                <rect x="232" y="182" width="118" height="18" fill="#93a9ff" />
                <text x="238" y="195" fontFamily="ui-monospace, monospace" fontSize="10" fill="#07080f" letterSpacing="1">
                  PLATE · CANDIDATE
                </text>
              </motion.g>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {stage >= 3 && (
              <motion.g key="seg" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <rect x="40" y="24" width="560" height="96" fill="#07080f" opacity="0.92" />
                {PLATE.replace(/ /g, "").split("").map((c, i) => (
                  <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}>
                    <rect x={58 + i * 52} y="40" width="40" height="56" fill="none" stroke={stage === 4 ? "#93a9ff" : "#ece6da"} strokeOpacity={stage === 4 ? 1 : 0.6} />
                    <text x={78 + i * 52} y="78" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="26" fontWeight="700" fill="#ece6da">
                      {c}
                    </text>
                    <text x={78 + i * 52} y="110" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="8" fill="#a8a398">
                      {String(i).padStart(2, "0")}
                    </text>
                  </motion.g>
                ))}
              </motion.g>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {stage === 4 && (
              <motion.g key="ocr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <rect x="40" y="316" width="560" height="44" fill="#93a9ff" />
                <text x="56" y="343" fontFamily="ui-monospace, monospace" fontSize="12" fill="#07080f" letterSpacing="1.5">
                  OCR OUTPUT →
                </text>
                <text x="584" y="345" textAnchor="end" fontFamily="ui-monospace, monospace" fontSize="20" fontWeight="700" fill="#07080f" letterSpacing="3">
                  {PLATE.replace(/ /g, "")}
                </text>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>

      <div className="border-t border-ivory/10">
        <div role="tablist" aria-label="Pipeline stages" className="grid grid-cols-5">
          {stages.map((s, i) => (
            <button
              key={s.k}
              role="tab"
              aria-selected={stage === i}
              onClick={() => {
                setAuto(false);
                setStage(i);
              }}
              className={`label relative px-1 py-3 text-[0.6rem] transition-colors sm:text-[0.6875rem] ${stage === i ? "text-accent" : "text-ivory-dim hover:text-ivory"}`}
            >
              <span className="hidden sm:inline">{String(i + 1).padStart(2, "0")} </span>
              {s.k}
              {stage === i && <motion.span layoutId="anpr-tab" className="absolute inset-x-2 top-0 h-px bg-accent" />}
            </button>
          ))}
        </div>
        <p className="min-h-[3rem] px-4 pb-4 text-sm text-ivory-dim" aria-live="polite">
          {stages[stage].d}
        </p>
      </div>
    </div>
  );
}
