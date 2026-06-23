import { getProcedure } from "./procedures";
import { ANESTHESIA, NURSES, ROOMS, SCOPES } from "./resources";
import type {
  Booking,
  Gate,
  GateState,
  OrchestrationResult,
  ProcedureDefinition,
  ResourceConflict,
  RiskLevel,
  Scope,
  SlotRecommendation,
} from "./types";

// ---- Gate engine -------------------------------------------------------------

export const GATE_LABELS: Record<string, string> = {
  prep: "Prep Instructions",
  labs: "Labs & Clearances",
  npo: "NPO Status",
  auth: "Insurance Auth",
  resources: "Scope & Room",
  anesthesia: "Anesthesia",
};

export const GATE_ORDER: Gate["key"][] = ["prep", "labs", "npo", "auth", "resources", "anesthesia"];

const STATE_RANK: Record<GateState, number> = { blocked: 0, locked: 1, pending: 2, passed: 3 };

// The lowest-passing gate = the most critical block on a booking.
export function lowestGate(gates: Gate[]): Gate {
  return [...gates].sort((a, b) => STATE_RANK[a.state] - STATE_RANK[b.state])[0];
}

export function prepScore(gates: Gate[]): number {
  if (!gates.length) return 0;
  const passed = gates.filter((g) => g.state === "passed").length;
  return Math.round((passed / gates.length) * 100);
}

export function allGatesPassed(gates: Gate[]): boolean {
  return gates.every((g) => g.state === "passed");
}

export function gateColor(state: GateState): string {
  switch (state) {
    case "passed":
      return "var(--steer-green)";
    case "pending":
      return "var(--steer-amber)";
    case "blocked":
      return "var(--steer-red)";
    default:
      return "var(--steer-muted)";
  }
}

// Build the default gate set for a procedure at booking creation.
export function initialGates(proc: ProcedureDefinition): Gate[] {
  const gates: Gate[] = [
    {
      key: "prep",
      label: GATE_LABELS.prep,
      state: "pending",
      status: "Sent",
      detail: "Prep instructions sent via SMS + Email. Awaiting patient acknowledgment.",
      channel: "SMS + Email",
    },
    {
      key: "labs",
      label: GATE_LABELS.labs,
      state: proc.labPanel.length ? "pending" : "passed",
      status: proc.labPanel.length ? "Ordered" : "Not required",
      detail: proc.labPanel.length
        ? `Required: ${proc.labPanel.join(", ")}. Querying EHR for results within window.`
        : "No pre-procedure labs required for standard cases.",
    },
    {
      key: "npo",
      label: GATE_LABELS.npo,
      state: "locked",
      status: "Not Confirmed",
      detail: "NPO reminders auto-send the night before and morning of. Patient confirmation pending.",
    },
    {
      key: "auth",
      label: GATE_LABELS.auth,
      state: proc.priorAuthTrigger ? "pending" : "passed",
      status: proc.priorAuthTrigger ? "Pending" : "Not required",
      detail: proc.priorAuthTrigger
        ? "Prior auth required for this procedure + payer. Request submitted, polling daily."
        : "Eligibility verified. No prior authorization required.",
    },
    {
      key: "resources",
      label: GATE_LABELS.resources,
      state: "pending",
      status: "Pending",
      detail: "Run the orchestration engine to reserve a clean scope and a room.",
    },
    {
      key: "anesthesia",
      label: GATE_LABELS.anesthesia,
      state: proc.anesthesia.includes("None") ? "passed" : "pending",
      status: proc.anesthesia.includes("None") ? "Waived" : "Not Scheduled",
      detail: proc.anesthesia.includes("None")
        ? "No anesthesia required for this procedure."
        : `${proc.anesthesia.join(" or ")} required. Pre-assessment task generated.`,
    },
  ];
  return gates;
}

// ---- Time helpers ------------------------------------------------------------

export function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
export function toHHMM(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

// ---- Multi-resource orchestration engine ------------------------------------
// Evaluates all four resource constraints in parallel and either confirms
// everything at once or surfaces exactly what is blocked.
export function orchestrate(
  booking: Booking,
  existing: Booking[],
  scopes: Scope[] = SCOPES,
): OrchestrationResult {
  const proc = getProcedure(booking.procedureId);
  if (!proc) return { ok: false, conflicts: [{ resource: "Room", blocked: true, reason: "Unknown procedure" }] };

  const start = toMin(booking.start);
  const end = start + booking.durationMin;
  const conflicts: ResourceConflict[] = [];

  const sameDayConfirmed = existing.filter(
    (b) => b.id !== booking.id && b.date === booking.date && (b.status === "Confirmed" || b.status === "Pending"),
  );

  // Room: required class (or fallback), respecting turnover buffer + maintenance.
  const roomCandidates = ROOMS.filter(
    (r) => r.roomClass === proc.roomClass || r.roomClass === proc.fallbackRoomClass,
  );
  let chosenRoom: string | undefined;
  for (const room of roomCandidates) {
    const inHours = start >= toMin(room.operatingHours.start) && end <= toMin(room.operatingHours.end);
    if (!inHours) continue;
    const maintClash = (room.maintenanceWindows ?? []).some((w) =>
      overlaps(start, end, toMin(w.start), toMin(w.end)),
    );
    if (maintClash) continue;
    const roomClash = sameDayConfirmed.some(
      (b) =>
        b.roomId === room.id &&
        overlaps(start, end + proc.turnoverMin, toMin(b.start), toMin(b.start) + b.durationMin + proc.turnoverMin),
    );
    if (!roomClash) {
      chosenRoom = room.id;
      break;
    }
  }
  if (!chosenRoom) {
    conflicts.push({
      resource: "Room",
      blocked: true,
      reason: `No ${proc.roomClass} free at ${booking.start} after the ${proc.turnoverMin}-min turnover buffer.`,
    });
  }

  // Scope: clean scope of required type, chosen by earliest-cleaned then fewest uses.
  const usedScopeIds = new Set(
    sameDayConfirmed
      .filter((b) => overlaps(start, end, toMin(b.start), toMin(b.start) + b.durationMin))
      .map((b) => b.scopeId)
      .filter(Boolean) as string[],
  );
  const cleanScopes = scopes
    .filter((s) => proc.scopeTypes.includes(s.type) && s.status === "Clean" && !usedScopeIds.has(s.id))
    .sort((a, b) => {
      const ta = a.lastReprocessed ? Date.parse(a.lastReprocessed) : 0;
      const tb = b.lastReprocessed ? Date.parse(b.lastReprocessed) : 0;
      if (ta !== tb) return ta - tb;
      return a.totalProcedures - b.totalProcedures;
    });
  let chosenScope = cleanScopes[0]?.id;
  if (!chosenScope) {
    const inRepro = scopes
      .filter((s) => proc.scopeTypes.includes(s.type) && s.status === "In Reprocessing")
      .sort((a, b) => (a.reprocessingEtaMin ?? 999) - (b.reprocessingEtaMin ?? 999))[0];
    conflicts.push({
      resource: "Scope",
      blocked: true,
      reason: inRepro
        ? `No clean ${proc.scopeTypes[0]} available. ${inRepro.id} is clean in ~${inRepro.reprocessingEtaMin} min.`
        : `No clean ${proc.scopeTypes[0]} available and none currently in reprocessing.`,
    });
  }

  // Anesthesia: provider with concurrent capacity in the window.
  let chosenAnes: string | undefined;
  if (!proc.anesthesia.includes("None")) {
    for (const a of ANESTHESIA) {
      const inShift = start >= toMin(a.shift.start) && end <= toMin(a.shift.end);
      if (!inShift) continue;
      const concurrent = sameDayConfirmed.filter(
        (b) => b.anesthesiaId === a.id && overlaps(start, end, toMin(b.start), toMin(b.start) + b.durationMin),
      ).length;
      if (concurrent < a.concurrentLimit) {
        chosenAnes = a.id;
        break;
      }
    }
    if (!chosenAnes) {
      conflicts.push({
        resource: "Anesthesia",
        blocked: true,
        reason: "All anesthesia providers at their concurrent case limit in this window.",
      });
    }
  }

  // Nursing: certified nurse(s) with capacity.
  const chosenNurses: string[] = [];
  for (const n of NURSES) {
    if (chosenNurses.length >= 1) break;
    const hasCerts = proc.requiredCerts.every((c) => n.certs.includes(c));
    if (!hasCerts) continue;
    const inShift = start >= toMin(n.shift.start) && end <= toMin(n.shift.end);
    if (!inShift) continue;
    const load = sameDayConfirmed.filter(
      (b) => b.nurseIds.includes(n.id) && overlaps(start, end, toMin(b.start), toMin(b.start) + b.durationMin),
    ).length;
    if (load < n.concurrentLimit) chosenNurses.push(n.id);
  }
  if (!chosenNurses.length) {
    conflicts.push({
      resource: "Nursing",
      blocked: true,
      reason: `No nurse with required certs (${proc.requiredCerts.join(", ") || "none"}) free in this window.`,
    });
  }

  const ok = conflicts.length === 0;
  if (ok) {
    return {
      ok,
      conflicts: [],
      reservation: {
        roomId: chosenRoom!,
        scopeId: chosenScope!,
        anesthesiaId: chosenAnes,
        nurseIds: chosenNurses,
      },
    };
  }

  // Surface AI next-available suggestion.
  const next = suggestNextSlot(booking, existing, scopes);
  return { ok, conflicts, nextAvailable: next ? { date: next.date, start: next.start, reason: next.reasoning[0] } : undefined };
}

// ---- Steer Studio AI ---------------------------------------------------------

// Suggest the next slot where all resources are simultaneously available.
export function suggestNextSlot(
  booking: Booking,
  existing: Booking[],
  scopes: Scope[] = SCOPES,
): SlotRecommendation | null {
  const proc = getProcedure(booking.procedureId);
  if (!proc) return null;
  const startMin = toMin(booking.start);
  for (let t = startMin; t <= toMin("16:30"); t += 15) {
    const probe: Booking = { ...booking, start: toHHMM(t) };
    const r = orchestrate(probe, existing, scopes);
    if (r.ok && r.reservation) {
      const room = ROOMS.find((x) => x.id === r.reservation!.roomId);
      const scope = scopes.find((x) => x.id === r.reservation!.scopeId);
      return {
        date: booking.date,
        start: toHHMM(t),
        roomId: r.reservation.roomId,
        scopeId: r.reservation.scopeId,
        confidence: t === startMin ? 0.97 : 0.88,
        reasoning: [
          `${room?.name} is open with the ${proc.turnoverMin}-min turnover satisfied`,
          `${scope?.id} (${scope?.type}) is clean and rotation-balanced`,
          proc.anesthesia.includes("None") ? "No anesthesia block needed" : "An anesthesia block is open in this window",
        ],
      };
    }
  }
  return null;
}

// Same-day cancellation risk from prep signals + history + procedure type.
export function scoreCancellationRisk(booking: Booking): { level: RiskLevel; confidence: number; reason: string } {
  const proc = getProcedure(booking.procedureId);
  const score = prepScore(booking.gates);
  const prepGate = booking.gates.find((g) => g.key === "prep");
  const inboundReplies = booking.comms.filter((c) => c.direction === "in").length;
  let risk = 0;
  if (score < 50) risk += 3;
  else if (score < 80) risk += 1;
  if (prepGate?.state === "blocked") risk += 2;
  else if (prepGate?.state !== "passed") risk += 1;
  if (inboundReplies === 0) risk += 1;
  if (proc?.prepProtocol === "Full Bowel Prep") risk += 1;
  if (booking.patient.problems.some((p) => /diabet|renal/i.test(p))) risk += 1;

  const level: RiskLevel = risk >= 4 ? "High" : risk >= 2 ? "Medium" : "Low";
  const confidence = Math.min(0.95, 0.6 + risk * 0.07);
  const reason =
    level === "High"
      ? "Prep gate unresolved and no patient acknowledgment — bowel prep adherence at risk."
      : level === "Medium"
        ? "Some readiness signals outstanding; proactive reminder recommended."
        : "All key readiness signals trending green.";
  return { level, confidence: Math.round(confidence * 100) / 100, reason };
}
