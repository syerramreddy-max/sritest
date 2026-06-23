"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import { PREP_PROTOCOLS } from "@/lib/mockData";

export default function ProtocolManager() {
  const [idx, setIdx] = useState(0);
  const [preview, setPreview] = useState(false);
  const proto = PREP_PROTOCOLS[idx];

  return (
    <>
      <PageHeader breadcrumb="Configuration" title="Protocol Manager" actions={<button className="btn btn-secondary" onClick={() => setPreview((p) => !p)}>{preview ? "Editor View" : "Preview as Patient"}</button>} />
      <div className="page-body">
        <div className="grid" style={{ gridTemplateColumns: "1fr 2fr" }}>
          <div className="card">
            <div className="card-head"><h3>Prep Protocols</h3></div>
            <div>
              {PREP_PROTOCOLS.map((p, i) => (
                <div key={p.kind} onClick={() => setIdx(i)} className="card-pad" style={{ cursor: "pointer", borderBottom: "1px solid var(--steer-border)", background: i === idx ? "var(--steer-teal-light)" : "transparent" }}>
                  <div style={{ fontWeight: 600, color: "var(--steer-navy)" }}>{p.kind}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{p.title}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>{proto.title}</h3>{proto.product && <span className="badge badge-teal">{proto.product}</span>}</div>
            <div className="card-pad">
              {preview ? (
                <div style={{ maxWidth: 520 }}>
                  <h2 style={{ fontSize: 18 }}>Your Preparation Instructions</h2>
                  <p className="muted">Please read carefully. Call us with any questions at (415) 555-0100.</p>
                  <div className="caps mt">Diet by day</div>
                  <ul>{proto.diet.map((d, i) => <li key={i}><strong>{d.day}:</strong> {d.instruction}</li>)}</ul>
                  {proto.medsHold.length > 0 && (<><div className="caps mt">Medications</div><ul>{proto.medsHold.map((m, i) => <li key={i}>{m}</li>)}</ul></>)}
                  <div className="caps mt">Arrival</div>
                  <p>{proto.arrival}</p>
                  <div className="caps mt">Bring</div>
                  <p>{proto.bring.join(" · ")}</p>
                  {proto.avoid.length > 0 && (<><div className="caps mt">Avoid</div><p>{proto.avoid.join(" · ")}</p></>)}
                </div>
              ) : (
                <>
                  <div className="field"><label>Protocol title</label><input defaultValue={proto.title} /></div>
                  {proto.product && <div className="field"><label>Bowel prep product</label><input defaultValue={proto.product} /></div>}
                  <div className="field"><label>Diet by day</label><textarea rows={4} defaultValue={proto.diet.map((d) => `${d.day}: ${d.instruction}`).join("\n")} /></div>
                  <div className="field"><label>Medication holds (auto-populated from patient meds at booking)</label><textarea rows={3} defaultValue={proto.medsHold.join("\n")} /></div>
                  <div className="field"><label>Arrival instructions</label><input defaultValue={proto.arrival} /></div>
                  <div className="flex gap mt">
                    <button className="btn btn-primary">Save Protocol</button>
                    <button className="btn btn-ghost">Add Video Embed</button>
                  </div>
                  <p className="hint mt">Steer Studio personalizes this protocol per patient — age, language, comorbidities (diabetes, renal, anticoagulation), and prior prep quality.</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
