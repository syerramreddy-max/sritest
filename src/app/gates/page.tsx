"use client";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { useStore } from "@/lib/store";
import { procedureName } from "@/lib/procedures";
import { GATE_LABELS, GATE_ORDER, gateColor, lowestGate } from "@/lib/engine";

const GLYPH: Record<string, string> = { passed: "✓", pending: "•", blocked: "!", locked: "—" };

export default function GatesMatrix() {
  const { bookings } = useStore();
  const router = useRouter();
  // Next 7 days sorted by gate risk (lowest gate first).
  const upcoming = [...bookings]
    .filter((b) => b.status !== "Cancelled")
    .sort((a, b) => a.prepScore - b.prepScore);

  return (
    <>
      <PageHeader breadcrumb="Readiness" title="Pre-Procedure Gates" />
      <div className="page-body">
        <p className="muted mb">
          A slot cannot be locked until every required gate is green. Bookings are ordered by gate risk — the most critical block first.
        </p>
        <div className="card" style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Procedure</th>
                <th>Date</th>
                {GATE_ORDER.map((g) => <th key={g} style={{ textAlign: "center" }}>{GATE_LABELS[g]}</th>)}
                <th>Most Critical</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.map((b) => {
                const low = lowestGate(b.gates);
                return (
                  <tr key={b.id} onClick={() => router.push(`/booking/${b.id}`)}>
                    <td>{b.patient.name}</td>
                    <td>{procedureName(b.procedureId)}</td>
                    <td className="mono">{b.date}</td>
                    {GATE_ORDER.map((key) => {
                      const g = b.gates.find((x) => x.key === key)!;
                      return (
                        <td key={key} style={{ textAlign: "center" }}>
                          <span className="gate-light" style={{ width: 24, height: 24, fontSize: 12, margin: "0 auto", background: gateColor(g.state) }} title={`${g.status}`}>
                            {GLYPH[g.state]}
                          </span>
                        </td>
                      );
                    })}
                    <td>
                      <span className="badge" style={{ background: gateColor(low.state) + "26", color: gateColor(low.state) }}>
                        {GATE_LABELS[low.key]}: {low.status}
                      </span>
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
