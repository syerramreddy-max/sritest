"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import BodyMap from "@/components/BodyMap";
import { regionLabel } from "@/lib/bodyRegions";
import type { PainSelection } from "@/lib/types";

// The 3D body map pulls in WebGL/Three.js, so load it client-only.
const Body3D = dynamic(() => import("@/components/Body3D"), {
  ssr: false,
  loading: () => <div className="body3d-loading">Loading 3D model…</div>,
});

interface Props {
  selections: PainSelection[];
  onChange: (next: PainSelection[]) => void;
}

type ViewMode = "3d" | "2d";

function sameSelection(a: PainSelection, b: PainSelection): boolean {
  return a.region === b.region && a.side === b.side && a.view === b.view;
}

function sameSpot(a: PainSelection, b: PainSelection): boolean {
  // In 3D there is no front/back flip, so collapse on region + side.
  return a.region === b.region && a.side === b.side;
}

export default function PainLocationStep({ selections, onChange }: Props) {
  const [mode, setMode] = useState<ViewMode>("3d");

  function toggle(sel: PainSelection) {
    const match = mode === "3d" ? sameSpot : sameSelection;
    const exists = selections.some((s) => match(s, sel));
    onChange(exists ? selections.filter((s) => !match(s, sel)) : [...selections, sel]);
  }

  return (
    <div className="panel">
      <div className="view-toggle" role="tablist" aria-label="Body map view">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "3d"}
          className={`view-toggle-btn ${mode === "3d" ? "active" : ""}`}
          onClick={() => setMode("3d")}
        >
          3D
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "2d"}
          className={`view-toggle-btn ${mode === "2d" ? "active" : ""}`}
          onClick={() => setMode("2d")}
        >
          2D
        </button>
      </div>

      {mode === "3d" ? (
        <Body3D selections={selections} onToggle={toggle} />
      ) : (
        <BodyMap selections={selections} onToggle={toggle} />
      )}

      <div className="selection-chips">
        {selections.length === 0 ? (
          <span style={{ color: "var(--muted)" }}>No areas selected yet</span>
        ) : (
          selections.map((s) => (
            <span key={`${s.region}-${s.side}-${s.view}`} className="chip">
              {regionLabel(s.region)}
              {s.side !== "center" ? ` · ${s.side}` : ""}
              <button type="button" aria-label="Remove" onClick={() => toggle(s)}>
                ×
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
}
