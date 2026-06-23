"use client";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { AiCard, RiskBadge, useToast } from "@/components/ui";
import { useStore } from "@/lib/store";
import { procedureName } from "@/lib/procedures";

const ORDER = { High: 0, Medium: 1, Low: 2 };

export default function RiskMonitor() {
  const { bookings, sendReminder } = useStore();
  const toast = useToast();
  const router = useRouter();
  const ranked = [...bookings]
    .filter((b) => b.status !== "Cancelled")
    .sort((a, b) => ORDER[a.cancellationRisk.level] - ORDER[b.cancellationRisk.level] || b.cancellationRisk.confidence - a.cancellationRisk.confidence);

  const high = ranked.filter((b) => b.cancellationRisk.level === "High");

  return (
    <>
      <PageHeader breadcrumb="Intelligence" title="Cancellation Risk Monitor" />
      <div className="page-body">
        <div className="grid grid-3 mb">
          <div className="stat"><div className="label">Same-Day Cancel Target</div><div className="value">&lt;3%</div><div className="sub good">vs 8–15% industry avg</div></div>
          <div className="stat"><div className="label">High-Risk Bookings</div><div className="value" style={{ color: high.length ? "var(--steer-red)" : "var(--steer-green)" }}>{high.length}</div><div className="sub">flagged by Steer Studio</div></div>
          <div className="stat"><div className="label">Interventions Available</div><div className="value">{ranked.filter((b) => b.cancellationRisk.level !== "Low").length}</div><div className="sub warn">proactive outreach</div></div>
        </div>

        {high[0] && (
          <AiCard
            title={`Top intervention: ${high[0].patient.name}`}
            confidence={high[0].cancellationRisk.confidence}
            reasoning={[high[0].cancellationRisk.reason, "Recommend Luna voice outreach within the next 4 hours.", "A confirmed prep purchase resolves the dominant risk signal."]}
          >
            <p style={{ fontSize: 13, margin: "6px 0 0" }}>{high[0].cancellationRisk.reason}</p>
          </AiCard>
        )}

        <div className="card mt">
          <div className="card-head"><h3>Risk Ranking</h3></div>
          <table className="table">
            <thead><tr><th>Patient</th><th>Procedure</th><th>Date</th><th>Risk</th><th>Signal</th><th></th></tr></thead>
            <tbody>
              {ranked.map((b) => (
                <tr key={b.id} onClick={() => router.push(`/booking/${b.id}`)}>
                  <td>{b.patient.name}</td>
                  <td>{procedureName(b.procedureId)}</td>
                  <td className="mono">{b.date}</td>
                  <td><RiskBadge level={b.cancellationRisk.level} confidence={b.cancellationRisk.confidence} /></td>
                  <td style={{ fontSize: 12.5 }}>{b.cancellationRisk.reason}</td>
                  <td onClick={(e) => e.stopPropagation()} className="right">
                    {b.cancellationRisk.level !== "Low" && (
                      <button className="btn btn-sm btn-secondary" onClick={() => { sendReminder(b.id); toast({ kind: "ok", title: "Outreach queued", desc: `Luna + SMS to ${b.patient.name}` }); }}>Intervene</button>
                    )}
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
