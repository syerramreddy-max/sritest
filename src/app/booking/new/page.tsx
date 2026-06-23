"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { AiCard, useToast } from "@/components/ui";
import { useStore } from "@/lib/store";
import { PROCEDURES, getProcedure } from "@/lib/procedures";
import { roomName, anesName, nurseName } from "@/lib/resources";
import { TODAY } from "@/lib/mockData";
import { IconCheck, IconAlert, IconChevron } from "@/components/icons";
import type { OrchestrationResult, Patient } from "@/lib/types";

const SAMPLE_PATIENTS: Patient[] = [
  { id: "P-2001", name: "Arthur Pennington", dob: "1955-04-02", mrn: "MRN-50011", phone: "+1 (415) 555-0301", language: "English", insurer: "Medicare", plan: "Part B", problems: ["Hyperlipidemia"], meds: ["Atorvastatin"], allergies: [] },
  { id: "P-2002", name: "Linda Vasquez", dob: "1968-12-15", mrn: "MRN-50022", phone: "+1 (415) 555-0322", language: "Spanish", insurer: "Aetna", plan: "PPO", problems: ["GERD", "Anemia"], meds: ["Pantoprazole"], allergies: ["Sulfa"] },
  { id: "P-2003", name: "Wei Chen", dob: "1979-07-21", mrn: "MRN-50033", phone: "+1 (415) 555-0344", language: "Mandarin", insurer: "Blue Shield", plan: "PPO 80/20", problems: [], meds: [], allergies: [] },
];

const PROVIDERS = ["Dr. Patel", "Dr. Okafor", "Dr. Singh", "Dr. Reyes", "Dr. Cho"];
const STEPS = ["Patient", "Procedure", "Provider", "Slot", "Resources", "Confirm"];

export default function NewBooking() {
  const { previewOrchestration, createBooking } = useStore();
  const router = useRouter();
  const toast = useToast();

  const [step, setStep] = useState(0);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [procedureId, setProcedureId] = useState("");
  const [provider, setProvider] = useState("");
  const [date, setDate] = useState(TODAY);
  const [start, setStart] = useState("13:30");
  const [search, setSearch] = useState("");

  const proc = getProcedure(procedureId);
  const filtered = SAMPLE_PATIENTS.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.mrn.includes(search));

  const preview: OrchestrationResult | null = useMemo(() => {
    if (step < 4 || !patient || !procedureId || !provider) return null;
    return previewOrchestration({ patient, procedureId, provider, date, start });
  }, [step, patient, procedureId, provider, date, start, previewOrchestration]);

  const canNext =
    (step === 0 && patient) ||
    (step === 1 && procedureId) ||
    (step === 2 && provider) ||
    step === 3 ||
    step === 4 ||
    step === 5;

  const confirm = () => {
    if (!patient || !procedureId || !provider) return;
    const { booking, result } = createBooking({ patient, procedureId, provider, date, start });
    if (result.ok) {
      toast({ kind: "ok", title: "Booking confirmed", desc: `${result.reservation!.scopeId} reserved for ${roomName(result.reservation!.roomId)} at ${start}.` });
    } else {
      toast({ kind: "warn", title: "Booking created — resources pending", desc: "Some resources are blocked. Resolve from the booking record." });
    }
    router.push(`/booking/${booking.id}`);
  };

  return (
    <>
      <PageHeader breadcrumb="Scheduling" title="New Booking" />
      <div className="page-body" style={{ maxWidth: 920 }}>
        {/* stepper */}
        <div className="flex gap mb wrap">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-sm" style={{ opacity: i <= step ? 1 : 0.45 }}>
              <span
                className="gate-light"
                style={{ width: 26, height: 26, fontSize: 12, background: i < step ? "var(--steer-green)" : i === step ? "var(--steer-teal)" : "var(--steer-muted)" }}
              >
                {i < step ? "✓" : i + 1}
              </span>
              <span style={{ fontWeight: 600, fontSize: 13, color: i === step ? "var(--steer-navy)" : "var(--steer-muted)" }}>{s}</span>
              {i < STEPS.length - 1 && <IconChevron size={14} className="ico muted" />}
            </div>
          ))}
        </div>

        <div className="card card-pad">
          {step === 0 && (
            <>
              <h3 className="mb">Find or create a patient</h3>
              <div className="field">
                <input placeholder="Search by name or MRN…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="opt-grid">
                {filtered.map((p) => (
                  <button key={p.id} className={`opt ${patient?.id === p.id ? "selected" : ""}`} onClick={() => setPatient(p)}>
                    <div className="t">{p.name}</div>
                    <div className="s mono">{p.mrn} · DOB {p.dob}</div>
                    <div className="s">{p.insurer} · {p.plan}</div>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h3 className="mb">Select procedure type</h3>
              <div className="opt-grid">
                {PROCEDURES.map((p) => (
                  <button key={p.id} className={`opt ${procedureId === p.id ? "selected" : ""}`} onClick={() => setProcedureId(p.id)}>
                    <div className="t">{p.name}</div>
                    <div className="s">{p.defaultDurationMin} min · {p.roomClass}</div>
                    <div className="s">{p.scopeTypes.join(" + ")} · {p.prepProtocol}</div>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h3 className="mb">Assign provider</h3>
              <div className="opt-grid">
                {PROVIDERS.map((p) => (
                  <button key={p} className={`opt ${provider === p ? "selected" : ""}`} onClick={() => setProvider(p)}>
                    <div className="t">{p}</div>
                    <div className="s">Gastroenterology</div>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h3 className="mb">Choose a slot</h3>
              <div className="grid grid-2">
                <div className="field">
                  <label>Date</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="field">
                  <label>Start time</label>
                  <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
                </div>
              </div>
              {proc && (
                <p className="hint">
                  {proc.name} runs {proc.defaultDurationMin} min with a {proc.turnoverMin}-min room turnover and {proc.reprocessingMin}-min scope reprocessing.
                </p>
              )}
            </>
          )}

          {step === 4 && proc && (
            <>
              <h3 className="mb">Resource confirmation</h3>
              <p className="muted" style={{ marginTop: -8 }}>
                Steer Studio evaluated room, scope, anesthesia and nursing in parallel for {date} at {start}.
              </p>
              {preview?.ok && preview.reservation ? (
                <div className="card card-pad" style={{ background: "var(--steer-teal-light)", borderColor: "var(--steer-teal)" }}>
                  <div className="flex gap items-center mb"><IconCheck className="ico" style={{ color: "var(--steer-green)" }} /> <strong style={{ color: "var(--steer-navy)" }}>All four resources available — ready to reserve atomically.</strong></div>
                  <dl className="kv">
                    <dt>Room</dt><dd>{roomName(preview.reservation.roomId)}</dd>
                    <dt>Scope</dt><dd className="mono">{preview.reservation.scopeId}</dd>
                    <dt>Anesthesia</dt><dd>{anesName(preview.reservation.anesthesiaId)}</dd>
                    <dt>Nursing</dt><dd>{preview.reservation.nurseIds.map(nurseName).join(", ") || "—"}</dd>
                  </dl>
                </div>
              ) : (
                <>
                  <div className="card card-pad" style={{ borderColor: "var(--steer-red)" }}>
                    <div className="flex gap items-center mb"><IconAlert className="ico" style={{ color: "var(--steer-red)" }} /> <strong style={{ color: "var(--steer-navy)" }}>Conflict — the requested slot cannot be fully reserved.</strong></div>
                    {preview?.conflicts.map((c, i) => (
                      <div key={i} className="flex gap items-center" style={{ padding: "6px 0", borderTop: i ? "1px solid var(--steer-border)" : "none" }}>
                        <span className="badge badge-red">{c.resource}</span>
                        <span style={{ fontSize: 13 }}>{c.reason}</span>
                      </div>
                    ))}
                  </div>
                  {preview?.nextAvailable && (
                    <div className="mt">
                      <AiCard
                        title={`Next available: ${preview.nextAvailable.start} on ${preview.nextAvailable.date}`}
                        confidence={0.9}
                        reasoning={[preview.nextAvailable.reason, "All four resources clear at this slot.", "Selecting this updates your requested time."]}
                      >
                        <button className="btn btn-sm btn-secondary" style={{ marginTop: 10 }} onClick={() => setStart(preview.nextAvailable!.start)}>
                          Use {preview.nextAvailable.start}
                        </button>
                      </AiCard>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {step === 5 && proc && patient && (
            <>
              <h3 className="mb">Confirmation summary</h3>
              <dl className="kv">
                <dt>Patient</dt><dd>{patient.name} · {patient.mrn}</dd>
                <dt>Procedure</dt><dd>{proc.name}</dd>
                <dt>Provider</dt><dd>{provider}</dd>
                <dt>Date / Time</dt><dd>{date} at {start}</dd>
                <dt>Duration</dt><dd>{proc.defaultDurationMin} min</dd>
                <dt>Prep protocol</dt><dd>{proc.prepProtocol}</dd>
                <dt>Anesthesia</dt><dd>{proc.anesthesia.join(" or ")}</dd>
                <dt>Prior auth</dt><dd>{proc.priorAuthTrigger ? "Required — will be triggered" : "Not required"}</dd>
              </dl>
              <p className="hint mt">
                On confirm, the orchestration engine reserves all resources atomically, initializes all six readiness gates,
                and triggers the patient confirmation + prep cascade.
              </p>
            </>
          )}
        </div>

        <div className="flex between mt">
          <button className="btn btn-ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</button>
          {step < STEPS.length - 1 ? (
            <button className="btn btn-primary" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>Continue</button>
          ) : (
            <button className="btn btn-primary" onClick={confirm}>
              <IconCheck size={16} /> Confirm Booking
            </button>
          )}
        </div>
      </div>
    </>
  );
}
