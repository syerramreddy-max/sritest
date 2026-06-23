import { getProcedure } from "./procedures";
import { initialGates, scoreCancellationRisk, prepScore } from "./engine";
import type { Booking, CommEvent, Gate, Patient, PrepProtocolKind } from "./types";

export const TODAY = "2026-06-24";
function dateOffset(days: number): string {
  const base = new Date("2026-06-24T00:00:00Z");
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

const PATIENTS: Patient[] = [
  {
    id: "P-1001",
    name: "Eleanor Whitman",
    dob: "1958-03-12",
    mrn: "MRN-44821",
    phone: "+1 (415) 555-0142",
    language: "English",
    insurer: "Blue Shield",
    plan: "PPO 80/20",
    problems: ["Type 2 Diabetes", "Hypertension"],
    meds: ["Metformin", "Lisinopril", "Apixaban"],
    allergies: ["Penicillin"],
  },
  {
    id: "P-1002",
    name: "Marcus Delgado",
    dob: "1971-09-28",
    mrn: "MRN-44890",
    phone: "+1 (415) 555-0188",
    language: "Spanish",
    insurer: "Aetna",
    plan: "HMO",
    problems: ["GERD"],
    meds: ["Omeprazole"],
    allergies: [],
  },
  {
    id: "P-1003",
    name: "Joyce Tanaka",
    dob: "1949-11-04",
    mrn: "MRN-45012",
    phone: "+1 (415) 555-0210",
    language: "English",
    insurer: "Medicare",
    plan: "Part B",
    problems: ["CKD Stage 3", "Atrial Fibrillation"],
    meds: ["Warfarin", "Metoprolol"],
    allergies: ["Latex"],
  },
  {
    id: "P-1004",
    name: "Daniel Osei",
    dob: "1985-06-19",
    mrn: "MRN-45120",
    phone: "+1 (415) 555-0233",
    language: "English",
    insurer: "United Healthcare",
    plan: "PPO",
    problems: ["Iron deficiency anemia"],
    meds: ["Ferrous sulfate"],
    allergies: [],
  },
  {
    id: "P-1005",
    name: "Rosa Iglesias",
    dob: "1963-01-25",
    mrn: "MRN-45233",
    phone: "+1 (415) 555-0277",
    language: "Spanish",
    insurer: "Cigna",
    plan: "PPO",
    problems: ["Obesity", "OSA"],
    meds: ["CPAP"],
    allergies: ["Codeine"],
  },
  {
    id: "P-1006",
    name: "Henry Cole",
    dob: "1956-08-08",
    mrn: "MRN-45340",
    phone: "+1 (415) 555-0299",
    language: "English",
    insurer: "Medicare",
    plan: "Advantage",
    problems: ["Cholangitis", "Gallstones"],
    meds: ["Ciprofloxacin"],
    allergies: [],
  },
];

function comms(date: string): CommEvent[] {
  return [
    { id: "c1", at: `${TODAY}T08:02:00`, channel: "SMS", direction: "out", label: "Booking confirmation", body: "Your procedure is confirmed.", status: "delivered" },
    { id: "c2", at: `${TODAY}T08:03:00`, channel: "Email", direction: "out", label: "Prep instructions", body: "Personalized prep instructions attached.", status: "opened" },
  ];
}

// Apply targeted overrides to a fresh gate set to simulate real-world states.
function tune(gates: Gate[], overrides: Partial<Record<Gate["key"], Partial<Gate>>>): Gate[] {
  return gates.map((g) => (overrides[g.key] ? { ...g, ...overrides[g.key] } : g));
}

interface Seed {
  id: string;
  patient: Patient;
  procedureId: string;
  provider: string;
  date: string;
  start: string;
  status: Booking["status"];
  roomId?: string;
  scopeId?: string;
  anesthesiaId?: string;
  nurseIds?: string[];
  gateOverrides?: Partial<Record<Gate["key"], Partial<Gate>>>;
  waitlistFor?: string;
  inboundReply?: boolean;
}

const SEEDS: Seed[] = [
  {
    id: "BK-2401",
    patient: PATIENTS[0],
    procedureId: "screening-colonoscopy",
    provider: "Dr. Patel",
    date: TODAY,
    start: "08:00",
    status: "Confirmed",
    roomId: "ENDO-1",
    scopeId: "CO-01",
    anesthesiaId: "ANES-1",
    nurseIds: ["RN-1"],
    gateOverrides: {
      prep: { state: "passed", status: "Acknowledged", detail: "Patient replied 'CONFIRMED' to prep SMS.", channel: "SMS" },
      labs: { state: "passed", status: "Cleared", detail: "CBC, BMP resulted within window. All normal." },
      npo: { state: "passed", status: "Confirmed", detail: "Patient confirmed NPO since 12:00 AM via SMS." },
      auth: { state: "passed", status: "Not required", detail: "Eligibility verified. Screening — no auth." },
      resources: { state: "passed", status: "Reserved", detail: "CO-01 reserved for Endo Suite 1 at 08:00." },
      anesthesia: { state: "passed", status: "Complete", detail: "MAC pre-assessment complete. ASA II. Dr. Ford signed off." },
    },
    inboundReply: true,
  },
  {
    id: "BK-2402",
    patient: PATIENTS[1],
    procedureId: "egd",
    provider: "Dr. Okafor",
    date: TODAY,
    start: "08:30",
    status: "Confirmed",
    roomId: "ENDO-2",
    scopeId: "GA-02",
    anesthesiaId: "ANES-2",
    nurseIds: ["RN-2"],
    gateOverrides: {
      prep: { state: "passed", status: "Acknowledged", detail: "Patient acknowledged via portal read-receipt." },
      labs: { state: "passed", status: "Not required" },
      npo: { state: "passed", status: "Confirmed", detail: "Confirmed NPO since 02:30 AM." },
      auth: { state: "passed", status: "Not required" },
      resources: { state: "passed", status: "Reserved", detail: "GA-02 reserved for Endo Suite 2 at 08:30." },
      anesthesia: { state: "passed", status: "Complete", detail: "MAC pre-assessment complete. ASA I." },
    },
    inboundReply: true,
  },
  {
    id: "BK-2403",
    patient: PATIENTS[2],
    procedureId: "ercp",
    provider: "Dr. Singh",
    date: TODAY,
    start: "09:00",
    status: "Confirmed",
    roomId: "FLUORO-1",
    scopeId: "DU-01",
    anesthesiaId: "ANES-2",
    nurseIds: ["RN-1"],
    gateOverrides: {
      prep: { state: "passed", status: "Acknowledged" },
      labs: { state: "blocked", status: "Failed", detail: "INR 3.4 — exceeds threshold for anticoagulation hold. Clinical review required before proceeding." },
      npo: { state: "pending", status: "Not Confirmed", detail: "Awaiting NPO confirmation. Reminder scheduled 5:00 AM." },
      auth: { state: "passed", status: "Approved", detail: "Auth #A-99214 approved through 2026-07-15. 1 unit, DOS 2026-06-24." },
      resources: { state: "passed", status: "Reserved", detail: "DU-01 reserved for Fluoroscopy/ERCP at 09:00." },
      anesthesia: { state: "passed", status: "Complete", detail: "General anesthesia. ASA III — in-person pre-assessment complete." },
    },
  },
  {
    id: "BK-2404",
    patient: PATIENTS[3],
    procedureId: "colonoscopy",
    provider: "Dr. Reyes",
    date: TODAY,
    start: "10:30",
    status: "Confirmed",
    roomId: "ENDO-1",
    scopeId: "CO-04",
    anesthesiaId: "ANES-1",
    nurseIds: ["RN-3"],
    gateOverrides: {
      prep: { state: "pending", status: "Sent", detail: "Prep instructions sent. No acknowledgment yet — escalation at 48h." },
      labs: { state: "passed", status: "Cleared" },
      npo: { state: "pending", status: "Not Confirmed" },
      auth: { state: "passed", status: "Not required" },
      resources: { state: "passed", status: "Reserved", detail: "CO-04 reserved for Endo Suite 1 at 10:30." },
      anesthesia: { state: "passed", status: "Complete" },
    },
  },
  {
    id: "BK-2405",
    patient: PATIENTS[4],
    procedureId: "colonoscopy",
    provider: "Dr. Patel",
    date: dateOffset(1),
    start: "09:30",
    status: "Confirmed",
    roomId: "ENDO-2",
    scopeId: "CO-01",
    anesthesiaId: "ANES-1",
    nurseIds: ["RN-2"],
    gateOverrides: {
      prep: { state: "blocked", status: "Failed", detail: "No acknowledgment at 72h pre-procedure. Flagged for nurse review. Luna voice outreach attempted x2." },
      labs: { state: "passed", status: "Cleared" },
      npo: { state: "locked", status: "Not Confirmed" },
      auth: { state: "passed", status: "Not required" },
      resources: { state: "passed", status: "Reserved" },
      anesthesia: { state: "pending", status: "Scheduled", detail: "MAC pre-assessment scheduled, not yet complete." },
    },
  },
  {
    id: "BK-2406",
    patient: PATIENTS[5],
    procedureId: "eus",
    provider: "Dr. Singh",
    date: dateOffset(2),
    start: "10:00",
    status: "Hold",
    gateOverrides: {
      prep: { state: "pending", status: "Sent" },
      labs: { state: "pending", status: "Ordered", detail: "CBC, CMP ordered in EHR. Awaiting results." },
      npo: { state: "locked", status: "Not Confirmed" },
      auth: { state: "pending", status: "Pending", detail: "Prior auth submitted to Medicare. Polling daily." },
      resources: { state: "blocked", status: "Conflict", detail: "EUS echoendoscope EC-01 is out for repair until 2026-06-27. No clean echoendoscope available." },
      anesthesia: { state: "pending", status: "Not Scheduled" },
    },
  },
  {
    id: "BK-2407",
    patient: PATIENTS[3],
    procedureId: "polypectomy",
    provider: "Dr. Reyes",
    date: dateOffset(3),
    start: "11:00",
    status: "Waitlisted",
    waitlistFor: "11:00",
    gateOverrides: {
      prep: { state: "pending", status: "Sent" },
      resources: { state: "pending", status: "Pending", detail: "Waitlisted — resources not yet reserved for requested 11:00 slot." },
    },
  },
];

export function buildSeedBookings(): Booking[] {
  return SEEDS.map((s) => {
    const proc = getProcedure(s.procedureId)!;
    const gates = tune(initialGates(proc), s.gateOverrides ?? {});
    const c = comms(s.date);
    if (s.inboundReply) {
      c.push({ id: "cr", at: `${TODAY}T08:11:00`, channel: "SMS", direction: "in", label: "Patient reply", body: "CONFIRMED", status: "replied" });
    }
    const booking: Booking = {
      id: s.id,
      patient: s.patient,
      procedureId: s.procedureId,
      provider: s.provider,
      date: s.date,
      start: s.start,
      durationMin: proc.defaultDurationMin,
      status: s.status,
      roomId: s.roomId,
      scopeId: s.scopeId,
      anesthesiaId: s.anesthesiaId,
      nurseIds: s.nurseIds ?? [],
      gates,
      cancellationRisk: { level: "Low", confidence: 0.8, reason: "" },
      prepScore: prepScore(gates),
      comms: c,
      interventions: [],
      waitlistFor: s.waitlistFor,
      createdAt: `${TODAY}T07:45:00`,
    };
    booking.cancellationRisk = scoreCancellationRisk(booking);
    return booking;
  });
}

// ---- Prep protocols ----------------------------------------------------------

export interface PrepProtocol {
  kind: PrepProtocolKind;
  title: string;
  product?: string;
  diet: { day: string; instruction: string }[];
  medsHold: string[];
  arrival: string;
  bring: string[];
  avoid: string[];
}

export const PREP_PROTOCOLS: PrepProtocol[] = [
  {
    kind: "Full Bowel Prep",
    title: "Split-Dose Bowel Preparation",
    product: "SuPrep (split-dose) or MiraLAX/Gatorade",
    diet: [
      { day: "D-3", instruction: "Stop high-fiber foods, nuts, seeds, and raw vegetables." },
      { day: "D-1", instruction: "Clear liquids only all day. No red or purple liquids." },
      { day: "D-1 evening", instruction: "First half of prep at 6:00 PM." },
      { day: "D-0", instruction: "Second half of prep 5 hours before arrival." },
    ],
    medsHold: ["Hold anticoagulants per provider", "Hold oral diabetes meds morning of", "Take BP meds with a small sip of water"],
    arrival: "Arrive 60 minutes before procedure for check-in and IV placement.",
    bring: ["Photo ID", "Insurance card", "Responsible adult driver"],
    avoid: ["Alcohol 24h prior", "Smoking morning of", "Iron supplements 5 days prior"],
  },
  {
    kind: "NPO only",
    title: "Nothing By Mouth (NPO)",
    diet: [
      { day: "D-1 evening", instruction: "No solid food after midnight." },
      { day: "D-0", instruction: "Clear liquids allowed up to 2 hours before arrival, then nothing." },
    ],
    medsHold: ["Hold oral diabetes meds morning of", "Take BP meds with a small sip of water"],
    arrival: "Arrive 45 minutes before procedure for check-in and IV placement.",
    bring: ["Photo ID", "Insurance card", "Responsible adult driver"],
    avoid: ["Alcohol 24h prior", "Smoking morning of"],
  },
  {
    kind: "Enema Prep",
    title: "Enema Preparation",
    product: "Two saline enemas (kit provided)",
    diet: [{ day: "D-0", instruction: "Light breakfast permitted unless sedation planned." }],
    medsHold: ["Take routine meds unless told otherwise"],
    arrival: "Arrive 30 minutes before procedure.",
    bring: ["Photo ID", "Insurance card"],
    avoid: ["Heavy meals morning of"],
  },
  {
    kind: "Modified Bowel Prep",
    title: "Modified Prep for Capsule Study",
    product: "Low-volume PEG the evening prior",
    diet: [{ day: "D-1", instruction: "Clear liquids after lunch." }],
    medsHold: ["Hold iron 5 days prior"],
    arrival: "Arrive 30 minutes before setup.",
    bring: ["Photo ID", "Loose two-piece clothing"],
    avoid: ["Strenuous activity during recording"],
  },
  {
    kind: "None",
    title: "No Special Preparation",
    diet: [{ day: "D-0", instruction: "No dietary restrictions." }],
    medsHold: [],
    arrival: "Arrive 20 minutes before procedure.",
    bring: ["Photo ID", "Insurance card"],
    avoid: [],
  },
];

export function getProtocol(kind: PrepProtocolKind): PrepProtocol {
  return PREP_PROTOCOLS.find((p) => p.kind === kind) ?? PREP_PROTOCOLS[4];
}
