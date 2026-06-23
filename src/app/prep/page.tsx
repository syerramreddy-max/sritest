"use client";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { RiskBadge, useToast } from "@/components/ui";
import { useStore } from "@/lib/store";
import { procedureName } from "@/lib/procedures";

function scoreClass(s: number) {
  return s >= 80 ? "badge-green" : s >= 50 ? "badge-amber" : "badge-red";
}

export default function PrepCompliance() {
  const { bookings, sendReminder, logIntervention } = useStore();
  const toast = useToast();
  const router = useRouter();

  // Upcoming procedures sorted by compliance ascending (highest risk on top).
  const upcoming = [...bookings]
    .filter((b) => b.status !== "Cancelled")
    .sort((a, b) => a.prepScore - b.prepScore);

  return (
    <>
      <PageHeader breadcrumb="Readiness" title="Prep Compliance Center" />
      <div className="page-body">
        <div className="grid grid-3 mb">
          <div className="stat"><div className="label">High Risk (0–49%)</div><div className="value" style={{ color: "var(--steer-red)" }}>{upcoming.filter((b) => b.prepScore < 50).length}</div></div>
          <div className="stat"><div className="label">Watch (50–79%)</div><div className="value" style={{ color: "var(--steer-amber)" }}>{upcoming.filter((b) => b.prepScore >= 50 && b.prepScore < 80).length}</div></div>
          <div className="stat"><div className="label">On Track (80–100%)</div><div className="value" style={{ color: "var(--steer-green)" }}>{upcoming.filter((b) => b.prepScore >= 80).length}</div></div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Procedures by Compliance Risk</h3><span className="muted" style={{ fontSize: 12 }}>Lowest readiness first</span></div>
          <table className="table">
            <thead>
              <tr><th>Patient</th><th>Procedure</th><th>Date</th><th>Prep Score</th><th>Cancellation Risk</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {upcoming.map((b) => (
                <tr key={b.id} onClick={() => router.push(`/booking/${b.id}`)}>
                  <td>{b.patient.name}</td>
                  <td>{procedureName(b.procedureId)}</td>
                  <td className="mono">{b.date}</td>
                  <td>
                    <div className="flex items-center gap-sm">
                      <span className={`badge ${scoreClass(b.prepScore)}`}>{b.prepScore}%</span>
                      <div className="progress" style={{ width: 90 }}>
                        <span style={{ width: `${b.prepScore}%`, background: b.prepScore >= 80 ? "var(--steer-green)" : b.prepScore >= 50 ? "var(--steer-amber)" : "var(--steer-red)" }} />
                      </div>
                    </div>
                  </td>
                  <td><RiskBadge level={b.cancellationRisk.level} confidence={b.cancellationRisk.confidence} /></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-sm">
                      <button className="btn btn-sm btn-ghost" onClick={() => { sendReminder(b.id); toast({ kind: "ok", title: "Reminder sent", desc: b.patient.name }); }}>Remind</button>
                      <button className="btn btn-sm btn-secondary" onClick={() => { logIntervention(b.id, "Marked as called — patient reached."); toast({ kind: "ok", title: "Marked as called" }); }}>Mark Called</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
