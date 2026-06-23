"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { AiCard, GateRail, Modal, PHI, RiskBadge, StatusBadge, useToast } from "@/components/ui";
import { useStore } from "@/lib/store";
import { getProcedure, procedureName } from "@/lib/procedures";
import { roomName, anesName, nurseName } from "@/lib/resources";
import { allGatesPassed } from "@/lib/engine";
import { getProtocol } from "@/lib/mockData";
import { IconCheck, IconAlert } from "@/components/icons";
import type { Gate } from "@/lib/types";

export default function BookingDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { getBooking, confirmBooking, sendReminder, logIntervention } = useStore();
  const toast = useToast();
  const [gateDetail, setGateDetail] = useState<Gate | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const booking = getBooking(id);
  if (!booking) {
    return (
      <>
        <PageHeader breadcrumb="Scheduling" title="Booking not found" />
        <div className="page-body"><p className="muted">No booking with id {id}.</p></div>
      </>
    );
  }
  const proc = getProcedure(booking.procedureId)!;
  const protocol = getProtocol(proc.prepProtocol);
  const locked = allGatesPassed(booking.gates);
  const resourceGate = booking.gates.find((g) => g.key === "resources")!;

  const runOrchestration = () => {
    const r = confirmBooking(booking.id);
    if (r.ok) toast({ kind: "ok", title: "Resources reserved", desc: `${r.reservation!.scopeId} → ${roomName(r.reservation!.roomId)} at ${booking.start}.` });
    else toast({ kind: "err", title: "Reservation blocked", desc: r.conflicts[0]?.reason });
  };

  return (
    <>
      <PageHeader
        breadcrumb={`Scheduling · ${booking.id}`}
        title={`${booking.patient.name} — ${proc.name}`}
        actions={
          <>
            <button className="btn btn-ghost" onClick={() => { sendReminder(booking.id); toast({ kind: "ok", title: "Reminder sent", desc: "SMS reminder dispatched to patient." }); }}>
              Send Reminder
            </button>
            <button className="btn btn-danger" onClick={() => setConfirmCancel(true)}>Cancel</button>
          </>
        }
      />
      <div className="page-body">
        {/* Gate rail */}
        <div className="flex between items-center mb wrap gap">
          <div className="flex gap items-center">
            <StatusBadge status={booking.status} />
            <RiskBadge level={booking.cancellationRisk.level} confidence={booking.cancellationRisk.confidence} />
            <span className="badge badge-teal">Prep readiness {booking.prepScore}%</span>
            <span className="muted mono">{booking.date} · {booking.start}</span>
          </div>
          {locked ? (
            <span className="badge badge-green"><IconCheck size={13} /> All gates passed — slot locked</span>
          ) : (
            <span className="badge badge-amber"><IconAlert size={13} /> Awaiting gate clearance</span>
          )}
        </div>

        <GateRail gates={booking.gates} onSelect={setGateDetail} />

        <div className="grid mt" style={{ gridTemplateColumns: "2fr 1fr" }}>
          <div>
            {/* Resource panel */}
            <div className="card">
              <div className="card-head"><h3>Resource Assignments</h3>
                {resourceGate.state !== "passed" && (
                  <button className="btn btn-sm btn-primary" onClick={runOrchestration}>Run Orchestration</button>
                )}
              </div>
              <div className="card-pad">
                {resourceGate.state === "blocked" && (
                  <div className="card card-pad mb" style={{ borderColor: "var(--steer-red)" }}>
                    <strong style={{ color: "var(--steer-navy)" }}>Conflict:</strong> {resourceGate.detail}
                  </div>
                )}
                <dl className="kv">
                  <dt>Room</dt><dd>{roomName(booking.roomId)}</dd>
                  <dt>Scope</dt><dd className="mono">{booking.scopeId ?? "— not reserved"}</dd>
                  <dt>Anesthesia</dt><dd>{anesName(booking.anesthesiaId)} ({proc.anesthesia.join(" / ")})</dd>
                  <dt>Nursing</dt><dd>{booking.nurseIds.map(nurseName).join(", ") || "— not assigned"} ({proc.nursingRatio})</dd>
                  <dt>Accessories</dt><dd>{proc.accessories.join(", ")}</dd>
                </dl>
              </div>
            </div>

            {/* Patient */}
            <div className="card mt">
              <div className="card-head"><h3>Patient</h3></div>
              <div className="card-pad">
                <dl className="kv">
                  <dt>Name</dt><dd>{booking.patient.name}</dd>
                  <dt>MRN</dt><dd className="mono">{booking.patient.mrn}</dd>
                  <dt>DOB</dt><dd><PHI value={booking.patient.dob} /></dd>
                  <dt>Phone</dt><dd><PHI value={booking.patient.phone} /></dd>
                  <dt>Language</dt><dd>{booking.patient.language}</dd>
                  <dt>Insurance</dt><dd>{booking.patient.insurer} · {booking.patient.plan}</dd>
                  <dt>Problems</dt><dd>{booking.patient.problems.join(", ") || "None"}</dd>
                  <dt>Medications</dt><dd>{booking.patient.meds.join(", ") || "None"}</dd>
                  <dt>Allergies</dt><dd>{booking.patient.allergies.join(", ") || "NKDA"}</dd>
                </dl>
              </div>
            </div>

            {/* Comms log */}
            <div className="card mt">
              <div className="card-head"><h3>Communication Log</h3></div>
              <div className="card-pad">
                <ul className="timeline">
                  {booking.comms.map((c) => (
                    <li key={c.id}>
                      <div className="tl-time">{c.at.slice(11, 16)} · {c.channel} · {c.direction === "in" ? "inbound" : "outbound"}</div>
                      <div className="tl-title">{c.label}</div>
                      <div style={{ fontSize: 13 }}>{c.body} <span className={`badge ${c.status === "replied" || c.status === "opened" || c.status === "delivered" ? "badge-green" : "badge-grey"}`}>{c.status}</span></div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <AiCard
              title={`${booking.cancellationRisk.level} cancellation risk`}
              confidence={booking.cancellationRisk.confidence}
              reasoning={[booking.cancellationRisk.reason, `Prep readiness at ${booking.prepScore}%.`, `${proc.prepProtocol} requires close adherence.`]}
            >
              <p style={{ fontSize: 13, margin: "6px 0 0" }}>{booking.cancellationRisk.reason}</p>
            </AiCard>

            <div className="card mt">
              <div className="card-head"><h3>Prep Timeline</h3></div>
              <div className="card-pad">
                <div className="caps">{protocol.title}</div>
                {protocol.product && <p style={{ fontSize: 13, margin: "4px 0 10px" }}>Product: {protocol.product}</p>}
                <ul className="timeline">
                  {protocol.diet.map((d, i) => (
                    <li key={i}>
                      <div className="tl-time">{d.day}</div>
                      <div style={{ fontSize: 13 }}>{d.instruction}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="card mt">
              <div className="card-head"><h3>Interventions</h3></div>
              <div className="card-pad">
                {booking.interventions.length === 0 ? (
                  <p className="muted" style={{ fontSize: 13 }}>No nurse interventions logged.</p>
                ) : (
                  <ul className="timeline">
                    {booking.interventions.map((iv, i) => (
                      <li key={i}><div className="tl-title">{iv.outcome}</div><div className="tl-time">by {iv.by}</div></li>
                    ))}
                  </ul>
                )}
                <button
                  className="btn btn-sm btn-secondary mt-sm"
                  onClick={() => { logIntervention(booking.id, "Reached patient — confirmed prep purchased and ride arranged."); toast({ kind: "ok", title: "Intervention logged" }); }}
                >
                  Log Call Outcome
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {gateDetail && (
        <Modal title={gateDetail.label} onClose={() => setGateDetail(null)}>
          <div className="flex gap items-center mb">
            <span className={`badge ${gateDetail.state === "passed" ? "badge-green" : gateDetail.state === "blocked" ? "badge-red" : "badge-amber"}`}>{gateDetail.status}</span>
            {gateDetail.channel && <span className="badge badge-grey">{gateDetail.channel}</span>}
          </div>
          <p>{gateDetail.detail}</p>
          {gateDetail.key === "resources" && gateDetail.state !== "passed" && (
            <button className="btn btn-primary mt" onClick={() => { runOrchestration(); setGateDetail(null); }}>Run Orchestration Engine</button>
          )}
        </Modal>
      )}

      {confirmCancel && (
        <Modal
          title="Cancel this booking?"
          onClose={() => setConfirmCancel(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setConfirmCancel(false)}>Keep Booking</button>
              <button className="btn btn-danger" onClick={() => { setConfirmCancel(false); toast({ kind: "warn", title: "Booking cancelled", desc: `${booking.patient.name} — ${proc.name}` }); router.push("/schedule"); }}>
                Cancel {booking.patient.name}&apos;s {proc.name}
              </button>
            </>
          }
        >
          <p>
            You are about to cancel <strong>{booking.patient.name}&apos;s {proc.name}</strong> on {booking.date} at {booking.start}.
            Reserved resources ({booking.scopeId}, {roomName(booking.roomId)}) will be released. This action cannot be undone.
          </p>
        </Modal>
      )}
    </>
  );
}
