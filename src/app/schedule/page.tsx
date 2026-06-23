"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { GateDots } from "@/components/ui";
import { useStore, toMin } from "@/lib/store";
import { getProcedure, procedureName } from "@/lib/procedures";
import { ROOMS } from "@/lib/resources";
import { IconPlus } from "@/components/icons";

const DAY_START = 7 * 60; // 07:00
const DAY_END = 17 * 60; // 17:00
const PX_PER_MIN = 1.4;

function dayOffsets() {
  const base = new Date("2026-06-24T00:00:00Z");
  return [0, 1, 2, 3].map((d) => {
    const dt = new Date(base);
    dt.setUTCDate(dt.getUTCDate() + d);
    return dt.toISOString().slice(0, 10);
  });
}

export default function ScheduleBoard() {
  const { bookings } = useStore();
  const router = useRouter();
  const days = dayOffsets();
  const [date, setDate] = useState(days[0]);

  const dayBookings = bookings.filter((b) => b.date === date && b.status !== "Cancelled" && b.status !== "Waitlisted");
  const hours: number[] = [];
  for (let t = DAY_START; t <= DAY_END; t += 60) hours.push(t);

  return (
    <>
      <PageHeader
        breadcrumb="Scheduling"
        title="Schedule Board"
        actions={
          <Link href="/booking/new" className="btn btn-primary">
            <IconPlus size={16} /> New Booking
          </Link>
        }
      />
      <div className="page-body">
        <div className="flex between items-center mb wrap gap">
          <div className="flex gap-sm">
            {days.map((d) => (
              <button
                key={d}
                className={`btn btn-sm ${d === date ? "btn-primary" : "btn-ghost"}`}
                onClick={() => setDate(d)}
              >
                {new Date(d + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
              </button>
            ))}
          </div>
          <div className="flex gap-sm wrap">
            <span className="badge badge-green">Confirmed</span>
            <span className="badge badge-amber">Pending</span>
            <span className="muted" style={{ fontSize: 12 }}>Gate dots: prep · labs · npo · auth · resources · anesthesia</span>
          </div>
        </div>

        <div className="card" style={{ overflowX: "auto", padding: 0 }}>
          <div style={{ display: "grid", gridTemplateColumns: `64px repeat(${ROOMS.length}, minmax(150px, 1fr))`, minWidth: 900 }}>
            {/* header row */}
            <div className="board-col-head" style={{ background: "var(--steer-navy)" }} />
            {ROOMS.map((r) => (
              <div className="board-col-head" key={r.id}>
                {r.name}
                <small>{r.roomClass}</small>
              </div>
            ))}

            {/* time rail */}
            <div style={{ position: "relative" }}>
              {hours.map((h) => (
                <div key={h} className="board-time" style={{ height: 60 * PX_PER_MIN, borderTop: "1px solid var(--steer-border)" }}>
                  {String(Math.floor(h / 60)).padStart(2, "0")}:00
                </div>
              ))}
            </div>

            {/* room columns */}
            {ROOMS.map((r) => (
              <div key={r.id} style={{ position: "relative", borderLeft: "1px solid var(--steer-border)", height: (DAY_END - DAY_START + 60) * PX_PER_MIN }}>
                {hours.map((h) => (
                  <div key={h} style={{ position: "absolute", top: (h - DAY_START) * PX_PER_MIN, left: 0, right: 0, height: 1, background: "var(--steer-border)" }} />
                ))}
                {(r.maintenanceWindows ?? []).map((w, i) => (
                  <div
                    key={i}
                    title={w.note}
                    style={{
                      position: "absolute",
                      top: (toMin(w.start) - DAY_START) * PX_PER_MIN,
                      height: (toMin(w.end) - toMin(w.start)) * PX_PER_MIN,
                      left: 2,
                      right: 2,
                      background: "repeating-linear-gradient(45deg, #f7fafc, #f7fafc 6px, #edf2f7 6px, #edf2f7 12px)",
                      borderRadius: 6,
                      border: "1px dashed var(--steer-muted)",
                      fontSize: 10,
                      color: "var(--steer-muted)",
                      padding: 4,
                    }}
                  >
                    Maintenance
                  </div>
                ))}
                {dayBookings
                  .filter((b) => b.roomId === r.id)
                  .map((b) => {
                    const proc = getProcedure(b.procedureId)!;
                    const top = (toMin(b.start) - DAY_START) * PX_PER_MIN;
                    const height = Math.max(b.durationMin * PX_PER_MIN, 44);
                    return (
                      <div
                        key={b.id}
                        className="proc-block"
                        onClick={() => router.push(`/booking/${b.id}`)}
                        style={{
                          position: "absolute",
                          top,
                          height,
                          left: 3,
                          right: 3,
                          background: `var(${proc.colorToken})`,
                          opacity: b.status === "Pending" ? 0.85 : 1,
                        }}
                      >
                        <div className="pb-title">{proc.name}</div>
                        <div className="pb-meta">
                          <span>{b.start}</span>
                          <span>{b.patient.name.split(" ")[0]}</span>
                          <span className="mono">{b.scopeId}</span>
                        </div>
                        <div className="pb-gate"><GateDots gates={b.gates} /></div>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
        {dayBookings.length === 0 && (
          <p className="muted mt">No procedures scheduled for this day. Create a new booking to populate the board.</p>
        )}
      </div>
    </>
  );
}
