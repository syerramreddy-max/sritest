"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import { Modal, useToast } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Scope, ScopeStatus } from "@/lib/types";

const STATUS_CLASS: Record<ScopeStatus, string> = {
  Clean: "s-clean",
  "In Use": "s-use",
  Dirty: "s-dirty",
  "In Reprocessing": "s-reprocessing",
  "In Repair": "s-repair",
};
const STATUS_BADGE: Record<ScopeStatus, string> = {
  Clean: "badge-green",
  "In Use": "badge-teal",
  Dirty: "badge-amber",
  "In Reprocessing": "badge-amber",
  "In Repair": "badge-red",
};

// Enforced state machine — only valid transitions are offered.
const TRANSITIONS: Record<ScopeStatus, ScopeStatus[]> = {
  Clean: ["In Use", "In Repair"],
  "In Use": ["Dirty"],
  Dirty: ["In Reprocessing", "In Repair"],
  "In Reprocessing": ["Clean"],
  "In Repair": ["Clean"],
};

const FILTERS: ("All" | ScopeStatus)[] = ["All", "Clean", "In Use", "Dirty", "In Reprocessing", "In Repair"];

export default function ScopeTracker() {
  const { scopes, setScopeStatus } = useStore();
  const toast = useToast();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [selected, setSelected] = useState<Scope | null>(null);

  const shown = scopes.filter((s) => filter === "All" || s.status === filter);
  const counts = (st: ScopeStatus) => scopes.filter((s) => s.status === st).length;

  const transition = (s: Scope, to: ScopeStatus) => {
    setScopeStatus(s.id, to);
    toast({ kind: to === "Clean" ? "ok" : "info", title: `${s.id} → ${to}`, desc: to === "Clean" ? "Reprocessing cycle logged. Scope available for booking." : `Scope moved to ${to}.` });
    setSelected(null);
  };

  return (
    <>
      <PageHeader breadcrumb="Resources" title="Scope Tracker" />
      <div className="page-body">
        <div className="grid grid-4 mb">
          <div className="stat"><div className="label">Clean &amp; Ready</div><div className="value" style={{ color: "var(--steer-green)" }}>{counts("Clean")}</div></div>
          <div className="stat"><div className="label">In Reprocessing</div><div className="value" style={{ color: "var(--steer-amber)" }}>{counts("In Reprocessing")}</div></div>
          <div className="stat"><div className="label">In Use / Dirty</div><div className="value">{counts("In Use") + counts("Dirty")}</div></div>
          <div className="stat"><div className="label">In Repair</div><div className="value" style={{ color: "var(--steer-red)" }}>{counts("In Repair")}</div></div>
        </div>

        <div className="flex gap-sm mb wrap">
          {FILTERS.map((f) => (
            <button key={f} className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        <div className="scope-grid">
          {shown.map((s) => (
            <div key={s.id} className={`scope-card ${STATUS_CLASS[s.status]}`} onClick={() => setSelected(s)}>
              <div className="flex between items-center">
                <span className="scope-id">{s.id}</span>
                <span className={`badge ${STATUS_BADGE[s.status]}`}>{s.status}</span>
              </div>
              <div className="muted" style={{ fontSize: 12 }}>{s.type} · {s.manufacturer} {s.model}</div>
              <div style={{ fontSize: 12, marginTop: 8 }}>{s.location}</div>
              {s.status === "In Reprocessing" && s.reprocessingEtaMin != null && (
                <div className="badge badge-amber mt-sm">Clean in ~{s.reprocessingEtaMin} min</div>
              )}
              {s.status === "In Repair" && s.repairEta && (
                <div className="badge badge-red mt-sm">Returns {s.repairEta}</div>
              )}
              <div className="muted" style={{ fontSize: 11, marginTop: 8 }}>
                {s.totalProcedures.toLocaleString()} lifetime procedures · {s.societyCompliant ? "SGNA/ASGE ✓" : "Compliance flag"}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selected && (
        <Modal title={`${selected.id} — ${selected.type}`} onClose={() => setSelected(null)}>
          <div className="flex gap mb"><span className={`badge ${STATUS_BADGE[selected.status]}`}>{selected.status}</span><span className="badge badge-grey mono">{selected.serial}</span></div>
          <dl className="kv">
            <dt>Manufacturer</dt><dd>{selected.manufacturer} {selected.model}</dd>
            <dt>Location</dt><dd>{selected.location}</dd>
            <dt>Last reprocessed</dt><dd>{selected.lastReprocessed ? `${selected.lastReprocessed.replace("T", " ").slice(0, 16)} · ${selected.reprocessTech} · ${selected.aerUnit} #${selected.cycleNumber}` : "—"}</dd>
            <dt>Next maintenance</dt><dd>{selected.nextMaintenance}</dd>
            <dt>Lifetime uses</dt><dd>{selected.totalProcedures.toLocaleString()}</dd>
            <dt>Last use</dt><dd>{selected.lastUse ? `${selected.lastUse.procedure} · ${selected.lastUse.date} · ${selected.lastUse.provider}` : "—"}</dd>
            <dt>Compliance</dt><dd>{selected.societyCompliant ? "SGNA/ASGE compliant" : "Flagged — out of compliance"}</dd>
          </dl>
          {selected.damageHistory.length > 0 && (
            <>
              <div className="caps mt">Damage history</div>
              <ul style={{ fontSize: 13, paddingLeft: 18 }}>
                {selected.damageHistory.map((d, i) => <li key={i}>{d.date}: {d.description} — {d.outcome}</li>)}
              </ul>
            </>
          )}
          <div className="caps mt">Advance status (state machine)</div>
          <div className="flex gap-sm mt-sm wrap">
            {TRANSITIONS[selected.status].map((to) => (
              <button key={to} className="btn btn-sm btn-secondary" onClick={() => transition(selected, to)}>→ {to}</button>
            ))}
            {TRANSITIONS[selected.status].length === 0 && <span className="muted">No transitions available.</span>}
          </div>
        </Modal>
      )}
    </>
  );
}
