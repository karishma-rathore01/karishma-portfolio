"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { applyH, computeHomography, inPolygon, isConvex, type H, type Pt } from "@/lib/homography";

const PW = 300; // rectified plane size (top-down view)
const PH = 220;
const plane: Pt[] = [
  { x: 0, y: 0 },
  { x: PW, y: 0 },
  { x: PW, y: PH },
  { x: 0, y: PH },
];
const zone: Pt[] = [
  { x: 175, y: 40 },
  { x: 270, y: 40 },
  { x: 270, y: 150 },
  { x: 175, y: 150 },
];
const initialQuad: Pt[] = [
  { x: 120, y: 70 },
  { x: 300, y: 78 },
  { x: 390, y: 270 },
  { x: 20, y: 262 },
];

type Agent = { x: number; y: number; vx: number; vy: number };

function useAgents(n: number, running: boolean) {
  const [agents, setAgents] = useState<Agent[]>(() =>
    Array.from({ length: n }, (_, i) => ({
      x: 30 + ((i * 53) % (PW - 60)),
      y: 30 + ((i * 37) % (PH - 60)),
      vx: Math.cos(i * 1.7) * 28,
      vy: Math.sin(i * 2.3) * 22,
    })),
  );
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      setAgents((prev) =>
        prev.map((a) => {
          let { x, y, vx, vy } = a;
          x += vx * dt;
          y += vy * dt;
          if (x < 8 || x > PW - 8) vx *= -1;
          if (y < 8 || y > PH - 8) vy *= -1;
          return { x: Math.max(8, Math.min(PW - 8, x)), y: Math.max(8, Math.min(PH - 8, y)), vx, vy };
        }),
      );
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);
  return agents;
}

const fmt = (v: number) => (Math.abs(v) < 0.0005 ? "0.000" : v.toFixed(3));

/**
 * Interactive figure: drag the corners of the ground plane in the "camera" view.
 * H maps the rectified plane into the camera; its inverse maps observed points back
 * onto the plane, where the restricted-zone test is a simple polygon check.
 */
export default function HomographyLab() {
  const [quad, setQuad] = useState<Pt[]>(initialQuad);
  const [drag, setDrag] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  const agents = useAgents(7, visible && !reduced);
  const Hpc = useMemo(() => computeHomography(plane, quad), [quad]) as H; // plane → camera
  const Hcp = useMemo(() => computeHomography(quad, plane), [quad]) as H; // camera → plane

  const gridLines = useMemo(() => {
    const out: [Pt, Pt][] = [];
    for (let i = 0; i <= 10; i++) {
      const x = (i / 10) * PW;
      out.push([applyH(Hpc, { x, y: 0 }), applyH(Hpc, { x, y: PH })]);
    }
    for (let j = 0; j <= 8; j++) {
      const y = (j / 8) * PH;
      out.push([applyH(Hpc, { x: 0, y }), applyH(Hpc, { x: PW, y })]);
    }
    return out;
  }, [Hpc]);

  const zoneCam = zone.map((p) => applyH(Hpc, p));
  // "observed" positions in the camera frame, then back-projected to the plane for the test
  const observed = agents.map((a) => applyH(Hpc, a));
  const detections = observed.map((o) => {
    const back = applyH(Hcp, o);
    return { cam: o, plane: back, inside: inPolygon(back, zone) };
  });
  const flagged = detections.filter((d) => d.inside).length;

  const toSvg = (e: React.PointerEvent): Pt => {
    const ctm = svg.current!.getScreenCTM()!.inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm);
    return { x: Math.max(0, Math.min(410, p.x)), y: Math.max(0, Math.min(300, p.y)) };
  };

  const onMove = (e: React.PointerEvent) => {
    if (drag === null) return;
    const p = toSvg(e);
    const next = quad.map((q, i) => (i === drag ? p : q));
    if (isConvex(next)) setQuad(next);
  };

  const nudge = (i: number, dx: number, dy: number) => {
    const next = quad.map((q, k) => (k === i ? { x: q.x + dx, y: q.y + dy } : q));
    if (isConvex(next)) setQuad(next);
  };

  const poly = (pts: Pt[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <div ref={wrap} className="grid gap-px bg-ivory/10 lg:grid-cols-2">
      {/* camera view */}
      <figure className="bg-ink p-4 md:p-6">
        <figcaption className="label mb-3 flex justify-between text-ivory-dim">
          <span>A · Camera view</span>
          <span className="text-accent">drag corners</span>
        </figcaption>
        <svg
          ref={svg}
          viewBox="0 0 410 300"
          className="w-full touch-none select-none"
          onPointerMove={onMove}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
          role="img"
          aria-label="Perspective camera view of a ground plane with a restricted zone"
        >
          <rect width="410" height="300" fill="#0b0d1a" />
          {gridLines.map(([a, b], i) => (
            <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#ece6da" strokeOpacity="0.12" strokeWidth="0.8" />
          ))}
          <polygon points={poly(quad)} fill="none" stroke="#ece6da" strokeOpacity="0.5" />
          <polygon points={poly(zoneCam)} fill={flagged ? "rgba(255,90,60,0.14)" : "rgba(147,169,255,0.08)"} stroke={flagged ? "#ff5a3c" : "#93a9ff"} strokeDasharray="4 3" />
          {detections.map((d, i) => (
            <g key={i}>
              <circle cx={d.cam.x} cy={d.cam.y} r="4" fill={d.inside ? "#ff5a3c" : "#ece6da"} />
              {d.inside && <rect x={d.cam.x - 9} y={d.cam.y - 9} width="18" height="18" fill="none" stroke="#ff5a3c" />}
            </g>
          ))}
          {quad.map((q, i) => (
            <g key={i}>
              <circle
                cx={q.x}
                cy={q.y}
                r="14"
                fill="transparent"
                className="cursor-grab"
                data-cursor="Drag"
                tabIndex={0}
                role="slider"
                aria-label={`Plane corner ${i + 1} — use arrow keys to move`}
                aria-valuetext={`x ${Math.round(q.x)}, y ${Math.round(q.y)}`}
                onPointerDown={(e) => {
                  (e.target as Element).setPointerCapture(e.pointerId);
                  setDrag(i);
                }}
                onKeyDown={(e) => {
                  const s = e.shiftKey ? 10 : 3;
                  if (e.key === "ArrowLeft") nudge(i, -s, 0);
                  else if (e.key === "ArrowRight") nudge(i, s, 0);
                  else if (e.key === "ArrowUp") nudge(i, 0, -s);
                  else if (e.key === "ArrowDown") nudge(i, 0, s);
                  else return;
                  e.preventDefault();
                }}
              />
              <circle cx={q.x} cy={q.y} r={drag === i ? 7 : 5} fill="#93a9ff" pointerEvents="none" />
              <text x={q.x + 9} y={q.y - 8} fontSize="9" fill="#a8a398" fontFamily="ui-monospace, monospace" pointerEvents="none">
                P{i + 1}
              </text>
            </g>
          ))}
        </svg>
      </figure>

      {/* rectified view */}
      <figure className="bg-ink p-4 md:p-6">
        <figcaption className="label mb-3 flex justify-between text-ivory-dim">
          <span>B · Rectified plane (H⁻¹)</span>
          <span className={flagged ? "text-alert" : "text-accent"} aria-live="polite">
            {flagged ? `${flagged} in restricted zone` : "zone clear"}
          </span>
        </figcaption>
        <svg viewBox={`-20 -20 ${PW + 40} ${PH + 40}`} className="w-full" role="img" aria-label="Top-down rectified view of the plane">
          <rect x="-20" y="-20" width={PW + 40} height={PH + 40} fill="#0b0d1a" />
          {[...Array(11)].map((_, i) => (
            <line key={`v${i}`} x1={(i / 10) * PW} y1="0" x2={(i / 10) * PW} y2={PH} stroke="#ece6da" strokeOpacity="0.1" />
          ))}
          {[...Array(9)].map((_, j) => (
            <line key={`h${j}`} x1="0" y1={(j / 8) * PH} x2={PW} y2={(j / 8) * PH} stroke="#ece6da" strokeOpacity="0.1" />
          ))}
          <rect x="0" y="0" width={PW} height={PH} fill="none" stroke="#ece6da" strokeOpacity="0.5" />
          <polygon points={poly(zone)} fill={flagged ? "rgba(255,90,60,0.14)" : "rgba(147,169,255,0.08)"} stroke={flagged ? "#ff5a3c" : "#93a9ff"} strokeDasharray="4 3" />
          <text x={zone[0].x + 6} y={zone[0].y + 14} fontSize="9" fill={flagged ? "#ff5a3c" : "#93a9ff"} fontFamily="ui-monospace, monospace">
            RESTRICTED
          </text>
          {detections.map((d, i) => (
            <circle key={i} cx={d.plane.x} cy={d.plane.y} r="4" fill={d.inside ? "#ff5a3c" : "#ece6da"} />
          ))}
        </svg>
      </figure>

      {/* live matrix */}
      <div className="flex flex-col justify-between gap-4 bg-ink p-4 md:flex-row md:items-center md:p-6 lg:col-span-2">
        <div className="flex items-center gap-6">
          <span className="display text-3xl italic">H =</span>
          <div className="grid grid-cols-3 gap-x-5 gap-y-1 border-x border-ivory/30 px-3 font-mono text-xs tabular-nums text-ivory/80">
            {Hpc && Hpc.map((v, i) => <span key={i}>{fmt(v)}</span>)}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <p className="max-w-sm text-xs leading-relaxed text-ivory-dim">
            Computed live with the Direct Linear Transform from the four corner correspondences. An illustrative demonstration of the
            principle — not results from the paper.
          </p>
          <button
            type="button"
            onClick={() => setQuad(initialQuad)}
            className="label shrink-0 rounded-full border border-ivory/20 px-4 py-2 transition-colors hover:border-accent hover:text-accent"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
