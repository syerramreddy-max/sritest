import { PatientHeader } from "@/components/PatientHeader";
import { ClinicalNotePane } from "@/components/ClinicalNotePane";
import { ActionCenter } from "@/components/ActionCenter";

/**
 * SteerNotes V2.0 — "Command Center" split-screen dashboard.
 *
 * Top: patient banner + care-setting selector.
 * Left (~60%): AI clinical note with context-aware tabs.
 * Right (~40%): Action Center — CPOE staging, Level 2 biller, CDS alerts.
 */
export default function Home() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <PatientHeader />
      <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[3fr_2fr]">
        <div className="min-h-0 overflow-hidden border-b lg:border-b-0">
          <ClinicalNotePane />
        </div>
        <div className="min-h-0 overflow-hidden">
          <ActionCenter />
        </div>
      </main>
    </div>
  );
}
