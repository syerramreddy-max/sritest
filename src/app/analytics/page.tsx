"use client";

import PageHeader from "@/components/PageHeader";
import { useStore } from "@/lib/store";
import { PROCEDURES, getProcedure } from "@/lib/procedures";
import { ROOMS } from "@/lib/resources";

const METRICS = [
  { label: "Same-Day Cancellation Rate", value: "2.4%", target: "<3%", ok: true },
  { label: "Prep Compliance Rate", value: "87%", target: "85%+", ok: true },
  { label: "Gate Resolution Time", value: "9.2h", target: "<12h", ok: true },
  { label: "On-Time Start Rate", value: "91%", target: "90%+", ok: true },
  { label: "Scope Utilization", value: "68%", target: "70%+", ok: false },
  { label: "Room Utilization", value: "82%", target: "85%+", ok: false },
  { label: "Prior Auth Approval", value: "96%", target: "95%+", ok: true },
  { label: "Comm Engagement", value: "81%", target: "80%+", ok: true },
];

function Bar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div className="flex between" style={{ fontSize: 12.5 }}><span>{label}</span><span className="muted">{pct}%</span></div>
      <div className="progress" style={{ marginTop: 4 }}><span style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  );
}

export default function Analytics() {
  const { bookings } = useStore();

  const byProc = PROCEDURES.map((p) => ({ name: p.name, count: bookings.filter((b) => b.procedureId === p.id).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxProc = Math.max(1, ...byProc.map((x) => x.count));

  const gateFailures = (["prep", "labs", "npo", "auth", "resources", "anesthesia"] as const).map((k) => ({
    key: k,
    count: bookings.filter((b) => b.gates.find((g) => g.key === k)?.state === "blocked").length,
  }));

  return (
    <>
      <PageHeader breadcrumb="Intelligence" title="Utilization Analytics" />
      <div className="page-body">
        <div className="grid grid-4 mb">
          {METRICS.map((m) => (
            <div className="stat" key={m.label}>
              <div className="label">{m.label}</div>
              <div className="value" style={{ color: m.ok ? "var(--steer-green)" : "var(--steer-amber)" }}>{m.value}</div>
              <div className={`sub ${m.ok ? "good" : "warn"}`}>Target {m.target}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-2">
          <div className="card">
            <div className="card-head"><h3>Volume by Procedure Type</h3></div>
            <div className="card-pad">
              {byProc.map((x) => (
                <Bar key={x.name} label={x.name} pct={Math.round((x.count / maxProc) * 100)} color="var(--steer-teal)" />
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Room Utilization</h3></div>
            <div className="card-pad">
              {ROOMS.map((r) => {
                const use = bookings.filter((b) => b.roomId === r.id).reduce((s, b) => s + b.durationMin + (getProcedure(b.procedureId)?.turnoverMin ?? 0), 0);
                const pct = Math.min(100, Math.round((use / 600) * 100));
                return <Bar key={r.id} label={r.name} pct={pct} color={pct >= 85 ? "var(--steer-green)" : "var(--steer-amber)"} />;
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Gate Failure Analysis</h3></div>
            <div className="card-pad">
              {gateFailures.map((g) => (
                <Bar key={g.key} label={g.key.toUpperCase()} pct={g.count * 25} color="var(--steer-red)" />
              ))}
              <p className="hint">Blocked gates by category across all current bookings.</p>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Cancellation Trend (8 weeks)</h3></div>
            <div className="card-pad">
              <div className="flex" style={{ alignItems: "flex-end", gap: 8, height: 120 }}>
                {[12, 10, 9, 7, 6, 5, 3, 2.4].map((v, i) => (
                  <div key={i} style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ height: `${v * 8}px`, background: i === 7 ? "var(--steer-green)" : "var(--steer-teal)", borderRadius: 4 }} />
                    <div className="muted" style={{ fontSize: 10, marginTop: 4 }}>W{i + 1}</div>
                  </div>
                ))}
              </div>
              <p className="hint mt-sm">Same-day cancellations trending down from 12% to 2.4% since SteerProcedure go-live.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
