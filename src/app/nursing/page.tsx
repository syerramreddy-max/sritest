"use client";

import PageHeader from "@/components/PageHeader";
import { useStore } from "@/lib/store";
import { NURSES } from "@/lib/resources";
import { getProcedure } from "@/lib/procedures";

export default function NursingGrid() {
  const { bookings, today } = useStore();
  const day = bookings.filter((b) => b.date === today && b.status !== "Cancelled");

  return (
    <>
      <PageHeader breadcrumb="Resources" title="Nursing Grid" />
      <div className="page-body">
        <p className="muted mb">Auto-assignments optimize for certification match and workload balance. Charge nurse can reassign with override.</p>
        <div className="card">
          <table className="table">
            <thead><tr><th>Nurse</th><th>Certifications</th><th>Shift</th><th>Capacity</th><th>Assigned Cases</th></tr></thead>
            <tbody>
              {NURSES.map((n) => {
                const cases = day.filter((b) => b.nurseIds.includes(n.id));
                return (
                  <tr key={n.id}>
                    <td style={{ fontWeight: 600, color: "var(--steer-navy)" }}>{n.name}</td>
                    <td>{n.certs.map((c) => <span key={c} className="badge badge-teal" style={{ marginRight: 4 }}>{c}</span>)}</td>
                    <td className="mono">{n.shift.start}–{n.shift.end}</td>
                    <td><span className={`badge ${cases.length >= n.concurrentLimit ? "badge-amber" : "badge-green"}`}>{cases.length}/{n.concurrentLimit}</span></td>
                    <td>
                      {cases.length === 0 ? <span className="muted">—</span> : cases.map((b) => {
                        const proc = getProcedure(b.procedureId)!;
                        return <div key={b.id} style={{ fontSize: 12.5 }}>{b.start} · {proc.name} ({b.patient.name})</div>;
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
