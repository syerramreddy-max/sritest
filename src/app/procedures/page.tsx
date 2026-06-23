"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import { AiCard, useToast } from "@/components/ui";
import { PROCEDURES } from "@/lib/procedures";
import { useStore } from "@/lib/store";
import { roomName } from "@/lib/resources";
import type { ProcedureDefinition } from "@/lib/types";
import { IconChevron } from "@/components/icons";

export default function ProcedureLibrary() {
  const [open, setOpen] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sim, setSim] = useState<{ proc: string; text: string; ok: boolean } | null>(null);
  const { previewOrchestration } = useStore();
  const toast = useToast();

  const shown = PROCEDURES.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const simulate = (p: ProcedureDefinition) => {
    const r = previewOrchestration({
      patient: { id: "sim", name: "Simulated", dob: "", mrn: "", phone: "", language: "English", insurer: "", plan: "", problems: [], meds: [], allergies: [] },
      procedureId: p.id,
      provider: "Dr. Patel",
      date: "2026-06-24",
      start: "13:30",
    });
    if (r.ok && r.reservation) {
      setSim({ proc: p.id, ok: true, text: `Would reserve ${r.reservation.scopeId} in ${roomName(r.reservation.roomId)} at 13:30 with anesthesia + nursing.` });
    } else {
      setSim({ proc: p.id, ok: false, text: r.conflicts.map((c) => `${c.resource}: ${c.reason}`).join(" ") });
    }
    toast({ kind: r.ok ? "ok" : "warn", title: "Simulation complete", desc: r.ok ? "All resources available." : "Conflicts surfaced." });
  };

  return (
    <>
      <PageHeader breadcrumb="Configuration" title="Procedure Library" actions={<button className="btn btn-secondary" onClick={() => toast({ kind: "info", title: "Clone procedure", desc: "Opens a copy as a starting point." })}>Clone Procedure</button>} />
      <div className="page-body">
        <div className="field" style={{ maxWidth: 360 }}>
          <input placeholder="Search procedures…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="card">
          <table className="table">
            <thead>
              <tr><th></th><th>Procedure</th><th>Duration</th><th>Anesthesia</th><th>Scope</th><th>Room</th><th>Prep</th><th>Prior Auth</th></tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <FragmentRow key={p.id} p={p} open={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)} onSimulate={() => simulate(p)} sim={sim?.proc === p.id ? sim : null} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function FragmentRow({ p, open, onToggle, onSimulate, sim }: { p: ProcedureDefinition; open: boolean; onToggle: () => void; onSimulate: () => void; sim: { text: string; ok: boolean } | null }) {
  return (
    <>
      <tr onClick={onToggle}>
        <td><IconChevron size={14} className="ico" style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform .15s" }} /></td>
        <td style={{ fontWeight: 600, color: "var(--steer-navy)" }}>{p.name}</td>
        <td className="mono">{p.defaultDurationMin}m</td>
        <td>{p.anesthesia.join(" / ")}</td>
        <td>{p.scopeTypes.join(" + ")}</td>
        <td>{p.roomClass}</td>
        <td>{p.prepProtocol}</td>
        <td>{p.priorAuthTrigger ? <span className="badge badge-amber">Required</span> : <span className="badge badge-grey">No</span>}</td>
      </tr>
      {open && (
        <tr style={{ background: "var(--steer-sky)" }}>
          <td colSpan={8} style={{ padding: 20 }}>
            <div className="grid grid-2">
              <dl className="kv">
                <dt>Duration range</dt><dd>{p.minDurationMin}–{p.maxDurationMin} min (default {p.defaultDurationMin})</dd>
                <dt>Turnover buffer</dt><dd>{p.turnoverMin} min</dd>
                <dt>Reprocessing</dt><dd>{p.reprocessingMin} min</dd>
                <dt>Nursing ratio</dt><dd>{p.nursingRatio}</dd>
                <dt>Required certs</dt><dd>{p.requiredCerts.join(", ") || "None"}</dd>
                <dt>Fallback room</dt><dd>{p.fallbackRoomClass ?? "None"}</dd>
              </dl>
              <dl className="kv">
                <dt>Accessories</dt><dd>{p.accessories.join(", ") || "None"}</dd>
                <dt>Lab panel</dt><dd>{p.labPanel.join(", ") || "None"}</dd>
                <dt>Clearances</dt><dd>{p.clearances.join(", ") || "None"}</dd>
                <dt>CPT codes</dt><dd className="mono">{p.cptCodes.join(", ")}</dd>
                <dt>Risk flags</dt><dd>{p.riskFlags.map((r) => <span key={r} className="badge badge-red" style={{ marginRight: 4 }}>{r}</span>)}</dd>
              </dl>
            </div>
            <div className="flex gap mt">
              <button className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); onSimulate(); }}>Simulate Booking</button>
              <button className="btn btn-sm btn-ghost">Edit Definition</button>
              <button className="btn btn-sm btn-ghost">Version History</button>
            </div>
            {sim && (
              <div className="card card-pad mt" style={{ borderColor: sim.ok ? "var(--steer-green)" : "var(--steer-amber)" }}>
                <strong style={{ color: "var(--steer-navy)" }}>Simulation @ 13:30 today:</strong> {sim.text}
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
