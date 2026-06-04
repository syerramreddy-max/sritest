"use client";

import BodyMap from "@/components/BodyMap";
import { regionLabel } from "@/lib/bodyRegions";
import type { PainSelection } from "@/lib/types";

interface Props {
  selections: PainSelection[];
  onChange: (next: PainSelection[]) => void;
}

function sameSelection(a: PainSelection, b: PainSelection): boolean {
  return a.region === b.region && a.side === b.side && a.view === b.view;
}

export default function PainLocationStep({ selections, onChange }: Props) {
  function toggle(sel: PainSelection) {
    const exists = selections.some((s) => sameSelection(s, sel));
    onChange(exists ? selections.filter((s) => !sameSelection(s, sel)) : [...selections, sel]);
  }

  return (
    <div className="panel">
      <BodyMap selections={selections} onToggle={toggle} />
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
