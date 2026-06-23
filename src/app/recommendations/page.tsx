"use client";

import PageHeader from "@/components/PageHeader";
import { AiCard } from "@/components/ui";
import { useStore } from "@/lib/store";
import { procedureName } from "@/lib/procedures";

export default function Recommendations() {
  const { bookings, scopes } = useStore();
  const highRisk = bookings.filter((b) => b.cancellationRisk.level === "High");
  const cleanIdle = scopes.filter((s) => s.status === "Clean");
  const blocked = bookings.filter((b) => b.gates.some((g) => g.state === "blocked"));

  return (
    <>
      <PageHeader breadcrumb="Intelligence" title="AI Recommendations · Steer Studio" />
      <div className="page-body">
        <p className="muted mb">
          Every recommendation shows its reasoning and confidence, and is overridable by users with permission. Mark each as
          Helpful or Not Helpful to tune the monthly accuracy review.
        </p>

        <div className="grid grid-2">
          <AiCard
            title="Slot recommendation — backfill stranded time"
            confidence={0.91}
            reasoning={["Endo Suite 3 has a 25-min gap at 13:30", `${cleanIdle.length} colonoscopes are clean and rotation-balanced`, "Anesthesia block ANES-1 is open in this window"]}
          >
            <p style={{ fontSize: 13, margin: "6px 0 0" }}>Promote the next waitlisted Polypectomy into the 13:30 gap in Endo Suite 3.</p>
            <Feedback />
          </AiCard>

          {highRisk[0] && (
            <AiCard
              title={`Cancellation risk — ${highRisk[0].patient.name}`}
              confidence={highRisk[0].cancellationRisk.confidence}
              reasoning={[highRisk[0].cancellationRisk.reason, "Voice outreach in the next 4 hours cuts no-show probability ~40%", `${procedureName(highRisk[0].procedureId)} requires close prep adherence`]}
            >
              <p style={{ fontSize: 13, margin: "6px 0 0" }}>Trigger Luna voice outreach before end of day.</p>
              <Feedback />
            </AiCard>
          )}

          <AiCard
            title="Resource utilization optimization"
            confidence={0.84}
            reasoning={["Room utilization is at 78% vs the 85% target", "Two short gaps could be consolidated by shifting one PM case earlier", "No scope or anesthesia conflicts introduced"]}
          >
            <p style={{ fontSize: 13, margin: "6px 0 0" }}>Shift BK-2404 from 10:30 to 10:15 to consolidate idle time.</p>
            <Feedback />
          </AiCard>

          {blocked[0] && (
            <AiCard
              title="Conflict resolution suggestion"
              confidence={0.88}
              reasoning={["EUS echoendoscope EC-01 is out for repair until 2026-06-27", "No alternate echoendoscope is in inventory", "Rebooking after the repair ETA is the fastest path to green"]}
            >
              <p style={{ fontSize: 13, margin: "6px 0 0" }}>Rebook {blocked.find((b) => b.gates.some((g) => g.key === "resources" && g.state === "blocked"))?.patient.name ?? "the EUS case"} to 2026-06-27 or later once EC-01 returns.</p>
              <Feedback />
            </AiCard>
          )}

          <AiCard
            title="Anomaly detection"
            confidence={0.79}
            reasoning={["Dr. Singh's ERCP volume is 32% above the 8-week baseline", "Duodenoscope DU-01 reprocessing turnaround is trending up", "No scope failure spike detected"]}
          >
            <p style={{ fontSize: 13, margin: "6px 0 0" }}>Review ERCP block allocation and duodenoscope capacity for next week.</p>
            <Feedback />
          </AiCard>

          <AiCard
            title="Prep personalization"
            confidence={0.93}
            reasoning={["Patient has CKD Stage 3 — selected a low-volume, renal-safe prep", "Spanish-language instructions generated", "Split-dose timing aligned to a PM procedure"]}
          >
            <p style={{ fontSize: 13, margin: "6px 0 0" }}>Personalized prep generated for renal + language profile.</p>
            <Feedback />
          </AiCard>
        </div>
      </div>
    </>
  );
}

function Feedback() {
  return (
    <div className="flex gap-sm" style={{ marginTop: 10 }}>
      <button className="btn btn-sm btn-ghost">👍 Helpful</button>
      <button className="btn btn-sm btn-ghost">👎 Not helpful</button>
    </div>
  );
}
