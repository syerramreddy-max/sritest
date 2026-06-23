"use client";

import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { AiCard, EmptyState, useToast } from "@/components/ui";
import { useStore } from "@/lib/store";
import { procedureName } from "@/lib/procedures";
import { roomName } from "@/lib/resources";

export default function Waitlist() {
  const { bookings, promoteFromWaitlist } = useStore();
  const toast = useToast();
  const router = useRouter();
  const waitlisted = bookings.filter((b) => b.status === "Waitlisted");

  const promote = (id: string, name: string) => {
    const r = promoteFromWaitlist(id);
    if (r.ok) {
      toast({ kind: "ok", title: "Promoted from waitlist", desc: `${name} confirmed — ${r.reservation!.scopeId} → ${roomName(r.reservation!.roomId)}.` });
      router.push(`/booking/${id}`);
    } else {
      toast({ kind: "warn", title: "Still blocked", desc: r.conflicts[0]?.reason });
    }
  };

  return (
    <>
      <PageHeader breadcrumb="Scheduling" title="Waitlist Manager" />
      <div className="page-body">
        <AiCard
          title="2 open slots detected today that could absorb waitlisted cases"
          confidence={0.86}
          reasoning={["Endo Suite 3 has a 25-min stranded gap at 13:30", "A colonoscope is clean and idle", "Promoting from the waitlist would lift room utilization by ~6%"]}
        />
        <div className="card mt">
          <div className="card-head"><h3>Waitlisted Bookings ({waitlisted.length})</h3></div>
          {waitlisted.length === 0 ? (
            <EmptyState title="Waitlist is empty" desc="Every requested slot has been honored. Nothing waiting to be promoted." />
          ) : (
            <table className="table">
              <thead>
                <tr><th>Patient</th><th>Procedure</th><th>Provider</th><th>Requested</th><th>Date</th><th></th></tr>
              </thead>
              <tbody>
                {waitlisted.map((b) => (
                  <tr key={b.id}>
                    <td>{b.patient.name}</td>
                    <td>{procedureName(b.procedureId)}</td>
                    <td>{b.provider}</td>
                    <td className="mono">{b.waitlistFor ?? b.start}</td>
                    <td>{b.date}</td>
                    <td className="right"><button className="btn btn-sm btn-primary" onClick={() => promote(b.id, b.patient.name)}>Promote</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
