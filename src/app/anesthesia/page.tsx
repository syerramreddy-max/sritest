"use client";

import PageHeader from "@/components/PageHeader";
import { useStore } from "@/lib/store";
import { ANESTHESIA } from "@/lib/resources";
import { getProcedure, procedureName } from "@/lib/procedures";

export default function AnesthesiaCalendar() {
  const { bookings, today } = useStore();
  const day = bookings.filter((b) => b.date === today && b.anesthesiaId && b.status !== "Cancelled");

  return (
    <>
      <PageHeader breadcrumb="Resources" title="Anesthesia Calendar" />
      <div className="page-body">
        <div className="grid grid-3">
          {ANESTHESIA.map((a) => {
            const cases = day.filter((b) => b.anesthesiaId === a.id).sort((x, y) => x.start.localeCompare(y.start));
            return (
              <div className="card" key={a.id}>
                <div className="card-head">
                  <div>
                    <h3>{a.name}</h3>
                    <span className="muted" style={{ fontSize: 12 }}>{a.credential} · {a.shift.start}–{a.shift.end}</span>
                  </div>
                  <span className="badge badge-teal">≤{a.concurrentLimit} concurrent</span>
                </div>
                <div className="card-pad">
                  {a.blocks?.map((bl) => <div key={bl} className="badge badge-purple mb">{bl}</div>)}
                  {cases.length === 0 ? (
                    <p className="muted" style={{ fontSize: 13 }}>No cases assigned today.</p>
                  ) : (
                    <ul className="timeline">
                      {cases.map((b) => {
                        const proc = getProcedure(b.procedureId)!;
                        return (
                          <li key={b.id}>
                            <div className="tl-time">{b.start} · {b.durationMin}m</div>
                            <div className="tl-title">{proc.name} — {b.patient.name}</div>
                            <div style={{ fontSize: 12 }}>{proc.anesthesia.join(" / ")}</div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
