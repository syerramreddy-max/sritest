"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import type { Mesh } from "three";
import { BODY_REGIONS } from "@/lib/bodyRegions";
import type { BodyView, PainSelection, RegionId, Side } from "@/lib/types";

/** Geometry descriptor for a body part. */
type Geo =
  | { kind: "sphere"; r: number }
  | { kind: "capsule"; r: number; len: number }
  | { kind: "box"; w: number; h: number; d: number };

interface Part {
  region: RegionId;
  side: Side;
  view: BodyView;
  pos: [number, number, number];
  geo: Geo;
}

// Pairs are defined for the patient's LEFT side (x > 0, which appears on the
// viewer's right when facing the model) and mirrored to the right.
const LIMB_PAIRS: { region: RegionId; geo: Geo; x: number; y: number }[] = [
  { region: "shoulder", geo: { kind: "sphere", r: 0.12 }, x: 0.27, y: 1.32 },
  { region: "upper-arm", geo: { kind: "capsule", r: 0.075, len: 0.26 }, x: 0.32, y: 1.1 },
  { region: "elbow", geo: { kind: "sphere", r: 0.08 }, x: 0.34, y: 0.9 },
  { region: "forearm", geo: { kind: "capsule", r: 0.065, len: 0.24 }, x: 0.36, y: 0.7 },
  { region: "wrist-hand", geo: { kind: "sphere", r: 0.09 }, x: 0.38, y: 0.5 },
  { region: "hip", geo: { kind: "sphere", r: 0.11 }, x: 0.13, y: 0.82 },
  { region: "thigh", geo: { kind: "capsule", r: 0.1, len: 0.32 }, x: 0.15, y: 0.52 },
  { region: "knee", geo: { kind: "sphere", r: 0.105 }, x: 0.16, y: 0.27 },
  { region: "lower-leg", geo: { kind: "capsule", r: 0.085, len: 0.3 }, x: 0.16, y: 0.02 },
  { region: "ankle-foot", geo: { kind: "sphere", r: 0.095 }, x: 0.16, y: -0.24 },
];

const CENTER_PARTS: Part[] = [
  { region: "neck", side: "center", view: "front", pos: [0, 1.42, 0], geo: { kind: "capsule", r: 0.075, len: 0.05 } },
  { region: "upper-back", side: "center", view: "back", pos: [0, 1.16, -0.13], geo: { kind: "box", w: 0.34, h: 0.34, d: 0.05 } },
  { region: "lower-back", side: "center", view: "back", pos: [0, 0.92, -0.13], geo: { kind: "box", w: 0.3, h: 0.28, d: 0.05 } },
];

function buildParts(): Part[] {
  const parts: Part[] = [...CENTER_PARTS];
  for (const p of LIMB_PAIRS) {
    parts.push({ region: p.region, side: "left", view: "front", pos: [p.x, p.y, 0], geo: p.geo });
    parts.push({ region: p.region, side: "right", view: "front", pos: [-p.x, p.y, 0], geo: p.geo });
  }
  return parts;
}

function partKey(p: Pick<Part, "region" | "side">): string {
  return `${p.region}-${p.side}`;
}

function isSelected(sel: PainSelection[], region: RegionId, side: Side): boolean {
  return sel.some((s) => s.region === region && s.side === side);
}

const COLOR_DEFAULT = "#c2c5c9";
const COLOR_HOVER = "#f2b8ac";
const COLOR_SELECTED = "#e8492f";

function PartMesh({
  part,
  selected,
  hovered,
  onToggle,
  onHover,
}: {
  part: Part;
  selected: boolean;
  hovered: boolean;
  onToggle: (p: Part) => void;
  onHover: (key: string | null) => void;
}) {
  const ref = useRef<Mesh>(null);
  const color = selected ? COLOR_SELECTED : hovered ? COLOR_HOVER : COLOR_DEFAULT;

  return (
    <mesh
      ref={ref}
      position={part.pos}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onToggle(part);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(partKey(part));
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "auto";
      }}
      castShadow
    >
      {part.geo.kind === "sphere" && <sphereGeometry args={[part.geo.r, 24, 24]} />}
      {part.geo.kind === "capsule" && <capsuleGeometry args={[part.geo.r, part.geo.len, 8, 20]} />}
      {part.geo.kind === "box" && <boxGeometry args={[part.geo.w, part.geo.h, part.geo.d]} />}
      <meshStandardMaterial
        color={color}
        roughness={0.55}
        metalness={0.05}
        emissive={selected ? COLOR_SELECTED : "#000000"}
        emissiveIntensity={selected ? 0.35 : 0}
      />
    </mesh>
  );
}

/** Decorative, non-interactive body filler: head, torso, and the red shorts. */
function Decor() {
  return (
    <group>
      {/* Head */}
      <mesh position={[0, 1.64, 0]} castShadow>
        <sphereGeometry args={[0.17, 28, 28]} />
        <meshStandardMaterial color="#b9bcc0" roughness={0.6} />
      </mesh>
      {/* Chest + abdomen */}
      <mesh position={[0, 1.14, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.34, 8, 24]} />
        <meshStandardMaterial color={COLOR_DEFAULT} roughness={0.55} />
      </mesh>
      {/* Red shorts (brand accent, matches reference) */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <capsuleGeometry args={[0.21, 0.16, 8, 24]} />
        <meshStandardMaterial color={COLOR_SELECTED} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Scene({
  selections,
  hovered,
  onToggle,
  onHover,
}: {
  selections: PainSelection[];
  hovered: string | null;
  onToggle: (p: Part) => void;
  onHover: (key: string | null) => void;
}) {
  const parts = useMemo(buildParts, []);
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 6, 5]} intensity={1.1} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.4} />
      <group position={[0, -0.4, 0]} onPointerMissed={() => onHover(null)}>
        <Decor />
        {parts.map((p) => (
          <PartMesh
            key={partKey(p)}
            part={p}
            selected={isSelected(selections, p.region, p.side)}
            hovered={hovered === partKey(p)}
            onToggle={onToggle}
            onHover={onHover}
          />
        ))}
        <ContactShadows position={[0, -0.85, 0]} opacity={0.35} scale={3} blur={2.4} far={2} />
      </group>
      <OrbitControls
        enablePan={false}
        minDistance={2.2}
        maxDistance={5}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.7}
        target={[0, 0.35, 0]}
      />
    </>
  );
}

interface Body3DProps {
  selections: PainSelection[];
  onToggle: (sel: PainSelection) => void;
}

export default function Body3D({ selections, onToggle }: Body3DProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  const hoveredLabel = useMemo(() => {
    if (!hovered) return null;
    const [region, side] = hovered.split("-") as [RegionId, Side];
    const r = BODY_REGIONS[region];
    if (!r) return null;
    return `${r.label}${side !== "center" ? ` (${side})` : ""}`;
  }, [hovered]);

  return (
    <div className="body3d">
      <div className="bodymap-toolbar">
        <div className="bodymap-hint">{hoveredLabel ?? "Drag to rotate · tap where it hurts"}</div>
      </div>
      <div className="body3d-canvas">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.4, 3.4], fov: 38 }}
          gl={{ antialias: true, alpha: true }}
        >
          <Scene
            selections={selections}
            hovered={hovered}
            onToggle={(p) => onToggle({ region: p.region, side: p.side, view: p.view })}
            onHover={setHovered}
          />
        </Canvas>
      </div>
    </div>
  );
}
