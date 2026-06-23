"use client";

import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { AiCard, GateDots, RiskBadge, StatusBadge } from "@/components/ui";
import { useStore } from "@/lib/store";
import { procedureName, getProcedure } from "@/lib/procedures";
import { lowestGate, GATE_LABELS } from "@/lib/engine";
import { roomName } from "@/lib/resources";
import { IconPlus, IconScope, IconClock } from "@/components/icons";

export default function Dashboard() {
  const { bookings, scopes, today } = useStore();
  const todays = bookings.filter((b) => b.date === today && b.status !== "Cancelled");
  const confirmed = todays.filter((b) => b.status === "Confirmed");
  const blocked = bookings.filter((b) => b.gates.some((g) => g.state === "blocked"));
  const highRisk = bookings.filter((b) => b.cancellationRisk.level === "High");
  const cleanScopes = scopes.filter((s) => s.status === "Clean");

  return (
    <>
      <PageHeader
        breadcrumb="Scheduling"
        title="Dashboard"
        actions={
          <Link href="/booking/new" className="btn btn-primary">
            <IconPlus size={16} /> New Booking
          </Link>
        }
      />
      <div className="page-body">
        <div className="grid grid-4 mb">
          <div className="stat">
            <div className="label">Today&apos;s Procedures</div>
            <div className="value">{todays.length}</div>
            <div className="sub good">{confirmed.length} confirmed &amp; orchestrated</div>
          </div>
          <div className="stat">
            <div className="label">Clean Scopes Ready</div>
            <div className="value">{cleanScopes.length}</div>
            <div className="sub">{scopes.filter((s) => s.status === "In Reprocessing").length} in reprocessing</div>
          </div>
          <div className="stat">
            <div className="label">Blocked Gates</div>
            <div className="value" style={{ color: blocked.length ? "var(--steer-red)" : "var(--steer-green)" }}>
              {blocked.length}
            </div>
            <div className={`sub ${blocked.length ? "bad" : "good"}`}>
              {blocked.length ? "Require resolution before lock" : "All bookings clear"}
            </div>
          </div>
          <div className="stat">
            <div className="label">High Cancellation Risk</div>
            <div className="value" style={{ color: highRisk.length ? "var(--steer-amber)" : "var(--steer-green)" }}>
              {highRisk.length}
            </div>
            <div className={`sub ${highRisk.length ? "warn" : "good"}`}>Steer Studio prediction</div>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: "2fr 1fr" }}>
          <div className="card">
            <div className="card-head">
              <h3>Today&apos;s Schedule</h3>
              <Link href="/schedule" className="btn btn-sm btn-secondary">Open Board</Link>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Procedure</th>
                  <th>Room</th>
                  <th>Gates</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {todays
                  .sort((a, b) => a.start.localeCompare(b.start))
                  .map((b) => (
                    <tr key={b.id} onClick={() => (window.location.href = `/booking/${b.id}`)}>
                      <td className="mono">{b.start}</td>
                      <td>{b.patient.name}</td>
                      <td>{procedureName(b.procedureId)}</td>
                      <td>{roomName(b.roomId)}</td>
                      <td><GateDots gates={b.gates} /></td>
                      <td><StatusBadge status={b.status} /></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div>
            <div className="section-title" style={{ marginTop: 0 }}>Steer Studio Highlights</div>
            {highRisk.slice(0, 1).map((b) => (
              <AiCard
                key={b.id}
                title={`${b.patient.name} — ${b.cancellationRisk.level} cancellation risk`}
                confidence={b.cancellationRisk.confidence}
                reasoning={[b.cancellationRisk.reason, "Recommend proactive Luna voice outreach today.", `Procedure: ${procedureName(b.procedureId)} on ${b.date}.`]}
              >
                <p style={{ fontSize: 13, margin: "6px 0 0" }}>{b.cancellationRisk.reason}</p>
                <Link href={`/booking/${b.id}`} className="btn btn-sm btn-secondary" style={{ marginTop: 10 }}>
                  Review booking
                </Link>
              </AiCard>
            ))}
            <div className="ai-card mt">
              <span className="ai-badge"><IconScope size={13} /> Resource optimization</span>
              <p style={{ fontSize: 13, margin: "8px 0 0" }}>
                {cleanScopes.length} clean scopes are idle. A 25-min gap exists in Endo Suite 3 at 13:30 — backfill from the
                waitlist to lift utilization.
              </p>
              <Link href="/waitlist" className="btn btn-sm btn-secondary" style={{ marginTop: 10 }}>
                View waitlist
              </Link>
            </div>
          </div>
        </div>

        <div className="section-title">Gate Health Across Bookings</div>
        <div className="grid grid-3">
          {(["prep", "labs", "npo", "auth", "resources", "anesthesia"] as const).map((key) => {
            const counts = bookings.reduce(
              (acc, b) => {
                const g = b.gates.find((x) => x.key === key)!;
                acc[g.state] = (acc[g.state] ?? 0) + 1;
                return acc;
              },
              {} as Record<string, number>,
            );
            return (
              <div className="card card-pad" key={key}>
                <div className="caps">{GATE_LABELS[key]}</div>
                <div className="flex gap mt-sm wrap">
                  <span className="badge badge-green">{counts.passed ?? 0} passed</span>
                  <span className="badge badge-amber">{(counts.pending ?? 0) + (counts.locked ?? 0)} pending</span>
                  <span className="badge badge-red">{counts.blocked ?? 0} blocked</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
