"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { INTRO_EVENT } from "@/components/layout/Loader";

const ACCENT = "#93a9ff";

/* ------------------------------------------------------------------ */
/* Shared pointer (the hero copy sits above the canvas)                */
/* ------------------------------------------------------------------ */
const pointer = { x: 0, y: 0 };
function usePointer() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
}

function useIntro() {
  const v = useRef(0);
  useEffect(() => {
    const start = () => {
      v.current = Math.max(v.current, 0.0001);
    };
    if ((window as unknown as { __krIntroDone?: boolean }).__krIntroDone) start();
    window.addEventListener(INTRO_EVENT, start);
    return () => window.removeEventListener(INTRO_EVENT, start);
  }, []);
  return v;
}

/* ------------------------------------------------------------------ */
/* Computational sculpture inside the arch                             */
/* ------------------------------------------------------------------ */
function fibonacciShell(n: number, r: number) {
  const pts: THREE.Vector3[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = g * i + y * 0.9;
    const k = r * (1 + 0.16 * Math.sin(3 * g * i) * rad);
    pts.push(new THREE.Vector3(Math.cos(th) * rad * k, y * r * 0.9, Math.sin(th) * rad * k));
  }
  return pts;
}

function nearestEdges(pts: THREE.Vector3[], k: number) {
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  pts.forEach((p, i) => {
    pts
      .map((q, j) => ({ j, d: i === j ? Infinity : p.distanceToSquared(q) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, k)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([i, j]);
        }
      });
  });
  return edges;
}

function Sculpture({ lite }: { lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.LineSegments>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);

  const pts = useMemo(() => fibonacciShell(lite ? 80 : 140, 1.35), [lite]);
  const edges = useMemo(() => nearestEdges(pts, 3), [pts]);
  const lineGeo = useMemo(() => {
    const pos = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => pos.set([pts[a].x, pts[a].y, pts[a].z, pts[b].x, pts[b].y, pts[b].z], i * 6));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [edges, pts]);
  const nodeGeo = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts), [pts]);
  const accentGeo = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts.filter((_, i) => i % 9 === 0)), [pts]);
  const coreGeo = useMemo(() => new THREE.IcosahedronGeometry(0.62, 1), []);
  const shellGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.9, 0)), []);

  const n = lite ? 10 : 22;
  const pulses = useMemo(() => Array.from({ length: n }, (_, i) => ({ e: (i * 7) % edges.length, t: (i * 0.137) % 1, s: 0.3 + ((i * 37) % 10) / 20 })), [n, edges.length]);
  const tmp = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, dt) => {
    if (group.current) {
      group.current.rotation.y += dt * 0.12;
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.3, 3, dt);
      group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, -pointer.x * 0.15, 3, dt);
    }
    if (core.current) {
      core.current.rotation.x += dt * 0.15;
      core.current.rotation.y += dt * 0.22;
    }
    if (shell.current) shell.current.rotation.y -= dt * 0.18;
    const m = pulsesRef.current;
    if (!m) return;
    pulses.forEach((p, i) => {
      p.t += dt * p.s;
      if (p.t >= 1) {
        const end = edges[p.e][1];
        const next = edges.findIndex(([a], idx) => a === end && idx !== p.e);
        p.e = next >= 0 ? next : (p.e + 13) % edges.length;
        p.t = 0;
      }
      const [a, b] = edges[p.e];
      tmp.position.lerpVectors(pts[a], pts[b], p.t);
      tmp.scale.setScalar(Math.sin(p.t * Math.PI) * 0.03 + 0.006);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[0, 0.45, 0]}>
      <group ref={group}>
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color="#eeeae2" transparent opacity={0.22} depthWrite={false} />
        </lineSegments>
        <points geometry={nodeGeo}>
          <pointsMaterial color="#eeeae2" size={0.035} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
        </points>
        <points geometry={accentGeo}>
          <pointsMaterial color={ACCENT} size={0.08} sizeAttenuation depthWrite={false} />
        </points>
        <instancedMesh ref={pulsesRef} args={[undefined, undefined, n]} frustumCulled={false}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </instancedMesh>
      </group>
      <mesh ref={core} geometry={coreGeo}>
        <meshStandardMaterial color="#c9cfe6" metalness={1} roughness={0.2} flatShading envMapIntensity={1.5} />
      </mesh>
      <lineSegments ref={shell} geometry={shellGeo}>
        <lineBasicMaterial color={ACCENT} transparent opacity={0.7} />
      </lineSegments>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Arch portal behind the figure                                       */
/* ------------------------------------------------------------------ */
function archShape(w: number, h: number) {
  const r = w / 2;
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(-r, h - r);
  s.absarc(0, h - r, r, Math.PI, 0, true);
  s.lineTo(r, 0);
  s.lineTo(-r, 0);
  return s;
}

function gradientTexture(stops: [number, string][], vertical = true) {
  const c = document.createElement("canvas");
  c.width = vertical ? 4 : 256;
  c.height = vertical ? 256 : 4;
  const g = c.getContext("2d")!;
  const grad = vertical ? g.createLinearGradient(0, 256, 0, 0) : g.createLinearGradient(0, 0, 256, 0);
  stops.forEach(([o, col]) => grad.addColorStop(o, col));
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Arch() {
  const W = 3.1;
  const H = 4.35;
  const geo = useMemo(() => {
    const g = new THREE.ShapeGeometry(archShape(W, H), 48);
    // map UVs to 0..1 so the gradient runs bottom → top
    const pos = g.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (pos.getX(i) + W / 2) / W;
      uv[i * 2 + 1] = pos.getY(i) / H;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return g;
  }, []);
  const outline = useMemo(() => {
    const pts = archShape(W + 0.45, H + 0.2).getPoints(64);
    return new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, p.y, 0)));
  }, []);
  const tex = useMemo(
    () =>
      gradientTexture([
        [0, "#0b0d1a"],
        [0.35, "#26306a"],
        [0.75, "#6f86e6"],
        [1, "#c9d4ff"],
      ]),
    [],
  );
  const ring = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (ring.current) ring.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.3) * 0.015;
  });
  return (
    <group position={[0, -1.9, -0.9]}>
      <mesh geometry={geo}>
        <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={0.95} />
      </mesh>
      <group ref={ring}>
        <lineLoop geometry={outline} position={[0, 0, 0.02]}>
          <lineBasicMaterial color="#c9d4ff" transparent opacity={0.35} />
        </lineLoop>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Ambient details                                                     */
/* ------------------------------------------------------------------ */
function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos.set([(Math.random() - 0.5) * 16, (Math.random() - 0.3) * 8, (Math.random() - 0.7) * 8], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.01;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#c9d4ff" size={0.018} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
    </points>
  );
}

function OrbitRing() {
  const g = useRef<THREE.Group>(null);
  const ticks = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 90; i++) {
      const t = (i / 90) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(t) * 1.9, 0, Math.sin(t) * 1.9));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.12;
  });
  return (
    <group position={[0, -1.25, 0]} rotation={[0.18, 0, 0.06]}>
      <group ref={g}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.9, 0.005, 6, 160]} />
          <meshBasicMaterial color="#c9d4ff" transparent opacity={0.4} />
        </mesh>
        <points geometry={ticks}>
          <pointsMaterial color={ACCENT} size={0.035} transparent opacity={0.9} />
        </points>
        <mesh position={[1.9, 0, 0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color={ACCENT} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Floor() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(147,169,255,0.28)");
    r.addColorStop(0.5, "rgba(60,72,140,0.12)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.899, 0]}>
      <planeGeometry args={[5.2, 5.2]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Choreography                                                        */
/* ------------------------------------------------------------------ */
function Rig({ children, offsetX }: { children: React.ReactNode; offsetX: number }) {
  const g = useRef<THREE.Group>(null);
  const intro = useIntro();
  const { camera } = useThree();

  useFrame((_, dt) => {
    if (!g.current) return;
    if (intro.current > 0 && intro.current < 1) intro.current = Math.min(1, intro.current + dt * 0.5);
    const e = 1 - Math.pow(1 - intro.current, 4);
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.2);

    g.current.position.x = THREE.MathUtils.damp(g.current.position.x, offsetX, 3, dt);
    g.current.position.y = -0.8 * (1 - e) + scroll * 0.9;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, pointer.x * 0.18 + (1 - e) * 0.6 - scroll * 0.4, 3, dt);
    g.current.scale.setScalar(0.92 + e * 0.08);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.35, 2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.35 + pointer.y * 0.2, 2, dt);
    camera.position.z = 10.6 - e * 0.6 + scroll * 1.5;
    camera.lookAt(offsetX * 0.35, 0.15, 0);
  });
  return <group ref={g}>{children}</group>;
}

export default function HeroScene({ lite = false }: { lite?: boolean }) {
  usePointer();
  const wrap = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [offsetX, setOffsetX] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    if (wrap.current) io.observe(wrap.current);
    const onResize = () => setOffsetX(0); // the canvas now has its own column
    onResize();
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={lite ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0.35, 10.6], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <ambientLight intensity={0.35} color="#b9c4ff" />
        <directionalLight position={[-3, 4, 5]} intensity={2.2} color="#fff3e6" />
        <directionalLight position={[3, 3, -4]} intensity={3.5} color={ACCENT} />
        <pointLight position={[0, 1, -1.5]} intensity={8} color="#9fb2ff" distance={6} />
        <Rig offsetX={offsetX}>
          <Arch />
          <Floor />
          <OrbitRing />
          <Sculpture lite={lite} />
        </Rig>
        <Dust count={lite ? 160 : 420} />
        <Environment resolution={lite ? 64 : 128} frames={1}>
          <Lightformer form="rect" intensity={2} color="#fff3e6" position={[-3, 3, 5]} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={3} color={ACCENT} position={[3, 2, -5]} scale={[6, 4, 1]} />
          <Lightformer form="ring" intensity={1.5} color="#c9d4ff" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={3} />
        </Environment>
      </Canvas>
    </div>
  );
}
