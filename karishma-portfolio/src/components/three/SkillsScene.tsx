"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

/** Labels render into a dedicated DOM layer, never into React-managed canvas nodes. */
const LabelLayer = createContext<React.RefObject<HTMLDivElement | null> | null>(null);
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { skillGroups, skills, type SkillGroupId } from "@/lib/data";

/** Cross-group relationships that reflect how the tools were actually used together. */
const links: [string, string][] = [
  ["Python", "OpenCV"],
  ["Python", "Pandas"],
  ["Python", "NumPy"],
  ["Python", "REST APIs"],
  ["Python", "Web Scraping"],
  ["OpenCV", "Tesseract OCR"],
  ["OpenCV", "Computer Vision"],
  ["Pandas", "Matplotlib"],
  ["SQL", "MySQL"],
  ["Git", "GitHub"],
  ["NumPy", "Image Processing"],
  ["OOP", "Python"],
  ["Data Structures", "C++"],
];

type Node = { name: string; group: SkillGroupId; pos: THREE.Vector3; dir: THREE.Vector2; hub?: boolean };

/** Six clusters on a 3 × 2 grid; members fan out radially so labels never stack. */
function layout() {
  const nodes: Node[] = [];
  const hubPos: Record<string, THREE.Vector3> = {};
  const cols = [-7.2, 0, 7.2];
  const rows = [1.7, -2.0];
  skillGroups.forEach((g, gi) => {
    const hub = new THREE.Vector3(cols[gi % 3], rows[Math.floor(gi / 3)], 0);
    hubPos[g.id] = hub;
    nodes.push({ name: g.label, group: g.id, pos: hub, dir: new THREE.Vector2(0, 1), hub: true });
    const members = skills.filter((s) => s.group === g.id);
    const r = 1.25 + members.length * 0.06;
    members.forEach((s, i) => {
      // spread over the lower/side arc, leaving the top free for the cluster title
      const span = Math.PI * 1.12;
      const t = -Math.PI / 2 - span / 2 + (members.length === 1 ? span / 2 : (i / (members.length - 1)) * span);
      const dir = new THREE.Vector2(Math.cos(t), Math.sin(t));
      const z = ((i % 3) - 1) * 0.25;
      nodes.push({ name: s.name, group: g.id, pos: hub.clone().add(new THREE.Vector3(dir.x * r, dir.y * r * 0.82, z)), dir });
    });
  });
  return { nodes, hubPos };
}

function SkillNode({
  node,
  active,
  dim,
  onHover,
}: {
  node: Node;
  active: boolean;
  dim: boolean;
  onHover: (n: string | null) => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const target = node.hub ? 0.17 : active ? 0.16 : 0.09;
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x, target, 8, dt));
  });
  const layer = useContext(LabelLayer);
  const color = active ? "#93a9ff" : node.hub ? "#14162a" : dim ? "#b9b9c4" : "#2a2d45";

  // label anchoring: outward from the cluster centre
  const side = node.hub ? "center" : node.dir.x < -0.35 ? "left" : node.dir.x > 0.35 ? "right" : "center";
  const below = node.hub ? false : node.dir.y < 0;
  const translate =
    side === "left" ? "translate(calc(-100% - 12px), -50%)" : side === "right" ? "translate(12px, -50%)" : below ? "translate(-50%, 10px)" : "translate(-50%, calc(-100% - 12px))";

  return (
    <group position={node.pos}>
      <mesh
        ref={ref}
        scale={target}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          if (!node.hub) onHover(node.name);
        }}
        onPointerOut={() => onHover(null)}
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={color} metalness={node.hub ? 0.9 : 0.5} roughness={0.25} envMapIntensity={1.2} />
      </mesh>
      <Html portal={(layer ?? undefined) as React.RefObject<HTMLElement> | undefined} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <span
          className={`block whitespace-nowrap font-mono uppercase transition-opacity duration-300 ${
            node.hub ? "text-[11px] font-medium tracking-[0.2em] text-[#14162a]" : "text-[11px] tracking-[0.1em] text-[#14162a]"
          } ${active ? "!text-[#2f3a8f] font-medium" : ""}`}
          style={{ transform: node.hub ? "translate(-50%, calc(-100% - 46px))" : translate, opacity: dim && !active ? 0.25 : node.hub ? 1 : 0.85 }}
        >
          {node.name}
        </span>
      </Html>
    </group>
  );
}

function Graph({
  active,
  filter,
  onHover,
}: {
  active: string | null;
  filter: SkillGroupId | null;
  onHover: (n: string | null) => void;
}) {
  const { nodes, hubPos } = useMemo(layout, []);
  const group = useRef<THREE.Group>(null);
  useFrame((st, dt) => {
    if (!group.current) return;
    const target = active ? group.current.rotation.y : Math.sin(st.clock.elapsedTime * 0.25) * 0.12;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, target, 2, dt);
  });

  const lineGeo = useMemo(() => {
    const segs: number[] = [];
    const byName = new Map(nodes.filter((n) => !n.hub).map((n) => [n.name, n.pos]));
    // member → hub
    nodes.forEach((n) => {
      if (n.hub) return;
      const h = hubPos[n.group];
      segs.push(n.pos.x, n.pos.y, n.pos.z, h.x, h.y, h.z);
    });
    // hub ring
    const hubs = skillGroups.map((g) => hubPos[g.id]);
    [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]].forEach(([i, j]) => {
      const h = hubs[i];
      const n = hubs[j];
      segs.push(h.x, h.y, h.z, n.x, n.y, n.z);
    });
    // cross-links
    links.forEach(([a, b]) => {
      const pa = byName.get(a);
      const pb = byName.get(b);
      if (pa && pb) segs.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(segs, 3));
    return g;
  }, [nodes, hubPos]);

  const activeNode = nodes.find((n) => n.name === active && !n.hub);
  const relatedGeo = useMemo(() => {
    if (!activeNode) return null;
    const segs: number[] = [];
    links.forEach(([a, b]) => {
      if (a !== activeNode.name && b !== activeNode.name) return;
      const other = nodes.find((n) => !n.hub && n.name === (a === activeNode.name ? b : a));
      if (other) segs.push(activeNode.pos.x, activeNode.pos.y, activeNode.pos.z, other.pos.x, other.pos.y, other.pos.z);
    });
    const h = hubPos[activeNode.group];
    segs.push(activeNode.pos.x, activeNode.pos.y, activeNode.pos.z, h.x, h.y, h.z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(segs, 3));
    return g;
  }, [activeNode, nodes, hubPos]);

  return (
    <group ref={group}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#16161a" transparent opacity={0.18} />
      </lineSegments>
      {relatedGeo && (
        <lineSegments geometry={relatedGeo}>
          <lineBasicMaterial color="#2f3a8f" transparent opacity={0.9} />
        </lineSegments>
      )}
      {nodes.map((n) => (
        <SkillNode
          key={`${n.group}-${n.name}-${n.hub ? "h" : "n"}`}
          node={n}
          active={!n.hub && n.name === active}
          dim={!!filter && n.group !== filter}
          onHover={onHover}
        />
      ))}
    </group>
  );
}

export default function SkillsScene({
  active,
  filter,
  onHover,
}: {
  active: string | null;
  filter: SkillGroupId | null;
  onHover: (n: string | null) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [mounted, setMounted] = useState(false); // mount once, then only pause rendering off-screen
  const labels = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { rootMargin: "200px" },
    );
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" data-cursor="Drag">
      {mounted && (
        <Canvas frameloop={inView ? "always" : "never"} dpr={[1, 1.75]} camera={{ position: [0, 0, 13.5], fov: 40 }} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 6, 4]} intensity={1.4} />
          <LabelLayer.Provider value={labels}>
            <Graph active={active} filter={filter} onHover={onHover} />
          </LabelLayer.Provider>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={false}
            minAzimuthAngle={-0.45}
            maxAzimuthAngle={0.45}
            minPolarAngle={Math.PI / 2 - 0.3}
            maxPolarAngle={Math.PI / 2 + 0.3}
          />
          <Environment resolution={128} frames={1}>
            <Lightformer form="rect" intensity={2.5} color="#ffffff" position={[0, 5, -5]} scale={[10, 3, 1]} />
            <Lightformer form="rect" intensity={1.2} color="#93a9ff" position={[-5, 0, 3]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
          </Environment>
        </Canvas>
      )}
      <div ref={labels} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />
    </div>
  );
}
