"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import { useStore } from "@/lib/store";
import { procedureName } from "@/lib/procedures";

// Canonical patient communication timeline (relative to procedure date).
const TIMELINE = [
  { day: "Booking Day", channel: "SMS + Email", content: "Confirmation: date, time, location, next steps" },
  { day: "Booking Day", channel: "SMS + Email + Portal", content: "Personalized, procedure-specific prep instructions" },
  { day: "D-7", channel: "SMS", content: "Weekly reminder with key prep note" },
  { day: "D-3", channel: "SMS + Email", content: "Full prep instructions resend + diet restrictions" },
  { day: "D-2", channel: "SMS", content: "“Tomorrow is the day to start your prep”" },
  { day: "D-1 AM", channel: "SMS", content: "Digital check-in link" },
  { day: "D-1 PM", channel: "SMS", content: "NPO reminder — nothing to eat/drink after [time]" },
  { day: "D-0 4am", channel: "SMS", content: "Morning-of: arrival time + what to bring" },
  { day: "D-0 post", channel: "SMS + Email", content: "Discharge instructions + follow-up link" },
  { day: "D+7", channel: "SMS", content: "Recovery check-in" },
  { day: "D+14", channel: "SMS", content: "Results ready / schedule follow-up" },
];

export default function Communications() {
  const { bookings, sendReminder } = useStore();
  const [selectedId, setSelectedId] = useState(bookings[0]?.id ?? "");
  const booking = bookings.find((b) => b.id === selectedId);

  return (
    <>
      <PageHeader breadcrumb="Readiness" title="Patient Communications" />
      <div className="page-body">
        <div className="grid" style={{ gridTemplateColumns: "1fr 2fr" }}>
          <div className="card">
            <div className="card-head"><h3>Bookings</h3></div>
            <div>
              {bookings.filter((b) => b.status !== "Cancelled").map((b) => (
                <div
                  key={b.id}
                  onClick={() => setSelectedId(b.id)}
                  className="card-pad"
                  style={{ cursor: "pointer", borderBottom: "1px solid var(--steer-border)", background: b.id === selectedId ? "var(--steer-teal-light)" : "transparent" }}
                >
                  <div style={{ fontWeight: 600, color: "var(--steer-navy)" }}>{b.patient.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{procedureName(b.procedureId)} · {b.date}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            {booking && (
              <>
                <div className="card">
                  <div className="card-head">
                    <h3>{booking.patient.name} — Log</h3>
                    <button className="btn btn-sm btn-secondary" onClick={() => sendReminder(booking.id)}>Send Message</button>
                  </div>
                  <div className="card-pad">
                    <ul className="timeline">
                      {booking.comms.map((c) => (
                        <li key={c.id}>
                          <div className="tl-time">{c.at.slice(11, 16)} · {c.channel} · {c.direction === "in" ? "inbound" : "outbound"}</div>
                          <div className="tl-title">{c.label}</div>
                          <div style={{ fontSize: 13 }}>{c.body} <span className={`badge ${["replied", "opened", "delivered"].includes(c.status) ? "badge-green" : "badge-grey"}`}>{c.status}</span></div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="card mt">
                  <div className="card-head"><h3>Scheduled Touchpoint Sequence</h3></div>
                  <table className="table">
                    <thead><tr><th>When</th><th>Channel</th><th>Content</th></tr></thead>
                    <tbody>
                      {TIMELINE.map((t, i) => (
                        <tr key={i}>
                          <td className="mono">{t.day}</td>
                          <td><span className="badge badge-teal">{t.channel}</span></td>
                          <td>{t.content}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
