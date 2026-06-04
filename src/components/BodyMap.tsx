"use client";

import { useMemo, useState } from "react";
import { BODY_REGIONS } from "@/lib/bodyRegions";
import type { BodyView, PainSelection, RegionId, Side } from "@/lib/types";

/** Geometry for a single clickable region on the body silhouette. */
type Shape =
  | { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number }
  | { kind: "rect"; x: number; y: number; w: number; h: number; r?: number };

interface Hotspot {
  region: RegionId;
  view: BodyView;
  /** Side of the SVG the shape is drawn on. */
  imageSide: Side;
  shape: Shape;
}

// Patient-perspective side from the drawn (image) side. On a front-facing
// figure the patient's right limb is on the viewer's left; reversed on the back.
function patientSide(imageSide: Side, view: BodyView): Side {
  if (imageSide === "center") return "center";
  if (view === "front") return imageSide === "left" ? "right" : "left";
  return imageSide;
}

const FRONT_LIMBS: Omit<Hotspot, "view">[] = [
  { region: "neck", imageSide: "center", shape: { kind: "rect", x: 135, y: 70, w: 30, h: 20, r: 6 } },
  { region: "shoulder", imageSide: "left", shape: { kind: "ellipse", cx: 104, cy: 110, rx: 22, ry: 16 } },
  { region: "shoulder", imageSide: "right", shape: { kind: "ellipse", cx: 196, cy: 110, rx: 22, ry: 16 } },
  { region: "upper-arm", imageSide: "left", shape: { kind: "rect", x: 78, y: 122, w: 20, h: 52, r: 9 } },
  { region: "upper-arm", imageSide: "right", shape: { kind: "rect", x: 202, y: 122, w: 20, h: 52, r: 9 } },
  { region: "elbow", imageSide: "left", shape: { kind: "ellipse", cx: 86, cy: 184, rx: 13, ry: 12 } },
  { region: "elbow", imageSide: "right", shape: { kind: "ellipse", cx: 214, cy: 184, rx: 13, ry: 12 } },
  { region: "forearm", imageSide: "left", shape: { kind: "rect", x: 72, y: 196, w: 18, h: 54, r: 8 } },
  { region: "forearm", imageSide: "right", shape: { kind: "rect", x: 210, y: 196, w: 18, h: 54, r: 8 } },
  { region: "wrist-hand", imageSide: "left", shape: { kind: "ellipse", cx: 78, cy: 264, rx: 14, ry: 17 } },
  { region: "wrist-hand", imageSide: "right", shape: { kind: "ellipse", cx: 222, cy: 264, rx: 14, ry: 17 } },
  { region: "hip", imageSide: "left", shape: { kind: "ellipse", cx: 130, cy: 322, rx: 20, ry: 18 } },
  { region: "hip", imageSide: "right", shape: { kind: "ellipse", cx: 170, cy: 322, rx: 20, ry: 18 } },
  { region: "thigh", imageSide: "left", shape: { kind: "rect", x: 114, y: 342, w: 26, h: 78, r: 12 } },
  { region: "thigh", imageSide: "right", shape: { kind: "rect", x: 160, y: 342, w: 26, h: 78, r: 12 } },
  { region: "knee", imageSide: "left", shape: { kind: "ellipse", cx: 127, cy: 440, rx: 17, ry: 16 } },
  { region: "knee", imageSide: "right", shape: { kind: "ellipse", cx: 173, cy: 440, rx: 17, ry: 16 } },
  { region: "lower-leg", imageSide: "left", shape: { kind: "rect", x: 118, y: 460, w: 20, h: 78, r: 10 } },
  { region: "lower-leg", imageSide: "right", shape: { kind: "rect", x: 162, y: 460, w: 20, h: 78, r: 10 } },
  { region: "ankle-foot", imageSide: "left", shape: { kind: "ellipse", cx: 128, cy: 560, rx: 16, ry: 18 } },
  { region: "ankle-foot", imageSide: "right", shape: { kind: "ellipse", cx: 172, cy: 560, rx: 16, ry: 18 } },
];

const BACK_ONLY: Omit<Hotspot, "view">[] = [
  { region: "neck", imageSide: "center", shape: { kind: "rect", x: 135, y: 70, w: 30, h: 20, r: 6 } },
  { region: "upper-back", imageSide: "center", shape: { kind: "rect", x: 122, y: 112, w: 56, h: 64, r: 10 } },
  { region: "lower-back", imageSide: "center", shape: { kind: "rect", x: 126, y: 182, w: 48, h: 58, r: 10 } },
];

function buildHotspots(view: BodyView): Hotspot[] {
  const limbs = FRONT_LIMBS.filter((h) => h.region !== "neck").map((h) => ({ ...h, view }));
  if (view === "front") {
    return [{ ...FRONT_LIMBS[0], view }, ...limbs];
  }
  const back = BACK_ONLY.map((h) => ({ ...h, view }));
  return [...back, ...limbs];
}

function shapeKey(h: Hotspot): string {
  return `${h.view}-${h.region}-${h.imageSide}`;
}

function isSelected(sel: PainSelection[], region: RegionId, side: Side, view: BodyView): boolean {
  return sel.some((s) => s.region === region && s.side === side && s.view === view);
}

interface BodyMapProps {
  selections: PainSelection[];
  onToggle: (sel: PainSelection) => void;
}

export default function BodyMap({ selections, onToggle }: BodyMapProps) {
  const [view, setView] = useState<BodyView>("front");
  const [hovered, setHovered] = useState<string | null>(null);
  const hotspots = useMemo(() => buildHotspots(view), [view]);

  function renderShape(h: Hotspot) {
    const side = patientSide(h.imageSide, h.view);
    const selected = isSelected(selections, h.region, side, h.view);
    const key = shapeKey(h);
    const isHover = hovered === key;
    const fill = selected ? "#e8492f" : isHover ? "#f2b8ac" : "#c7c9cc";
    const common = {
      fill,
      stroke: selected ? "#b5371e" : "#a9abae",
      strokeWidth: 1,
      style: { cursor: "pointer", transition: "fill 120ms ease" },
      onClick: () => onToggle({ region: h.region, side, view: h.view }),
      onMouseEnter: () => setHovered(key),
      onMouseLeave: () => setHovered(null),
      tabIndex: 0,
      role: "button" as const,
      "aria-pressed": selected,
      "aria-label": `${BODY_REGIONS[h.region].label}${side !== "center" ? `, ${side}` : ""}`,
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle({ region: h.region, side, view: h.view });
        }
      },
    };
    if (h.shape.kind === "ellipse") {
      return <ellipse key={key} cx={h.shape.cx} cy={h.shape.cy} rx={h.shape.rx} ry={h.shape.ry} {...common} />;
    }
    return (
      <rect
        key={key}
        x={h.shape.x}
        y={h.shape.y}
        width={h.shape.w}
        height={h.shape.h}
        rx={h.shape.r ?? 0}
        {...common}
      />
    );
  }

  const hoveredLabel = hovered
    ? (() => {
        const h = hotspots.find((x) => shapeKey(x) === hovered);
        if (!h) return null;
        const side = patientSide(h.imageSide, h.view);
        return `${BODY_REGIONS[h.region].label}${side !== "center" ? ` (${side})` : ""}`;
      })()
    : null;

  return (
    <div className="bodymap">
      <div className="bodymap-toolbar">
        <div className="bodymap-hint">{hoveredLabel ?? "Tap where it hurts"}</div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setView((v) => (v === "front" ? "back" : "front"))}
        >
          Flip to {view === "front" ? "Back" : "Front"}
        </button>
      </div>

      <svg viewBox="0 0 300 640" className="bodymap-svg" role="img" aria-label={`Body map, ${view} view`}>
        {/* Decorative silhouette behind interactive regions. */}
        <g fill="#d8dadd" stroke="none">
          <circle cx={150} cy={44} r={28} />
          <path d="M118 92 Q150 80 182 92 L186 250 Q186 268 170 270 L130 270 Q114 268 114 250 Z" />
          <rect x={120} y={250} width={60} height={70} rx={16} />
        </g>
        {hotspots.map(renderShape)}
        <text x={150} y={628} textAnchor="middle" className="bodymap-viewlabel">
          {view === "front" ? "Front" : "Back"} view
        </text>
      </svg>
    </div>
  );
}
