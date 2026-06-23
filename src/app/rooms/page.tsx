"use client";

import PageHeader from "@/components/PageHeader";
import { useStore, toMin } from "@/lib/store";
import { ROOMS } from "@/lib/resources";
import { getProcedure, procedureName } from "@/lib/procedures";

const DAY_START = 7 * 60;
const DAY_END = 17 * 60;

export default function RoomManager() {
  const { bookings, today } = useStore();
  const day = bookings.filter((b) => b.date === today && b.roomId && b.status !== "Cancelled");

  return (
    <>
      <PageHeader breadcrumb="Resources" title="Room Manager" />
      <div className="page-body">
        <p className="muted mb">Today&apos;s reservations per room with turnover buffers and maintenance windows enforced.</p>
        {ROOMS.map((r) => {
          const inRoom = day.filter((b) => b.roomId === r.id).sort((a, b) => a.start.localeCompare(b.start));
          const totalUse = inRoom.reduce((sum, b) => sum + b.durationMin + (getProcedure(b.procedureId)?.turnoverMin ?? 0), 0);
          const util = Math.round((totalUse / (DAY_END - DAY_START)) * 100);
          return (
            <div className="card mb" key={r.id}>
              <div className="card-head">
                <div>
                  <h3>{r.name}</h3>
                  <span className="muted" style={{ fontSize: 12 }}>{r.roomClass} · {r.operatingHours.start}–{r.operatingHours.end} · {r.installedEquipment.join(", ")}</span>
                </div>
                <span className={`badge ${util >= 85 ? "badge-green" : util >= 50 ? "badge-amber" : "badge-grey"}`}>{util}% utilized</span>
              </div>
              {/* timeline bar */}
              <div className="card-pad">
                <div style={{ position: "relative", height: 44, background: "var(--steer-sky)", borderRadius: 6, overflow: "hidden" }}>
                  {(r.maintenanceWindows ?? []).map((w, i) => (
                    <div key={i} title={w.note} style={{ position: "absolute", left: `${((toMin(w.start) - DAY_START) / (DAY_END - DAY_START)) * 100}%`, width: `${((toMin(w.end) - toMin(w.start)) / (DAY_END - DAY_START)) * 100}%`, top: 0, bottom: 0, background: "repeating-linear-gradient(45deg,#e2e8f0,#e2e8f0 5px,#cbd5e0 5px,#cbd5e0 10px)" }} />
                  ))}
                  {inRoom.map((b) => {
                    const proc = getProcedure(b.procedureId)!;
                    return (
                      <div
                        key={b.id}
                        title={`${b.start} ${proc.name} — ${b.patient.name}`}
                        style={{
                          position: "absolute",
                          left: `${((toMin(b.start) - DAY_START) / (DAY_END - DAY_START)) * 100}%`,
                          width: `${(b.durationMin / (DAY_END - DAY_START)) * 100}%`,
                          top: 4, bottom: 4, background: `var(${proc.colorToken})`, borderRadius: 4, color: "#fff", fontSize: 10, padding: "2px 4px", overflow: "hidden", whiteSpace: "nowrap",
                        }}
                      >
                        {b.start} {proc.name}
                      </div>
                    );
                  })}
                </div>
                {inRoom.length === 0 && <p className="muted mt-sm" style={{ fontSize: 13 }}>No reservations today — fully available.</p>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
