// SteerProcedure — core domain types
// AI-Native GI Orchestration Suite, built on the Steer Health platform.

export type AnesthesiaType = "None" | "Topical" | "Local" | "MAC" | "Propofol" | "General";

export type RoomClass =
  | "Standard Endo"
  | "Fluoro Room"
  | "EUS Room"
  | "Minor Procedure"
  | "Prep Room"
  | "IR/Minor";

export type ScopeType =
  | "Colonoscope"
  | "Gastroscope"
  | "Duodenoscope"
  | "Echoendoscope"
  | "Sigmoidoscope"
  | "Capsule"
  | "Anoscope"
  | "Ultrasound Probe";

export type PrepProtocolKind =
  | "Full Bowel Prep"
  | "Modified Bowel Prep"
  | "Enema Prep"
  | "NPO only"
  | "None";

export interface ProcedureDefinition {
  id: string;
  name: string;
  defaultDurationMin: number;
  minDurationMin: number;
  maxDurationMin: number;
  anesthesia: AnesthesiaType[];
  scopeTypes: ScopeType[];
  roomClass: RoomClass;
  fallbackRoomClass?: RoomClass;
  prepProtocol: PrepProtocolKind;
  turnoverMin: number;
  reprocessingMin: number;
  nursingRatio: string; // e.g. "1:1"
  requiredCerts: string[];
  accessories: string[];
  labPanel: string[];
  clearances: string[];
  cptCodes: string[];
  priorAuthTrigger: boolean;
  riskFlags: string[];
  colorToken: string; // CSS var for the schedule block
}

// ---- Resources ---------------------------------------------------------------

export type ScopeStatus =
  | "Clean"
  | "In Use"
  | "Dirty"
  | "In Reprocessing"
  | "In Repair";

export interface Scope {
  id: string;
  serial: string;
  type: ScopeType;
  manufacturer: string;
  model: string;
  status: ScopeStatus;
  location: string;
  lastReprocessed?: string; // ISO
  reprocessTech?: string;
  aerUnit?: string;
  cycleNumber?: number;
  nextMaintenance: string; // ISO date
  totalProcedures: number;
  lastUse?: { procedure: string; date: string; provider: string };
  reprocessingEtaMin?: number; // when In Reprocessing
  repairEta?: string; // ISO date when In Repair
  damageHistory: { date: string; description: string; outcome: string }[];
  societyCompliant: boolean;
}

export interface Room {
  id: string;
  name: string;
  roomClass: RoomClass;
  installedEquipment: string[];
  operatingHours: { start: string; end: string }; // "07:00"
  maintenanceWindows?: { start: string; end: string; note: string }[];
}

export interface AnesthesiaProvider {
  id: string;
  name: string;
  credential: string; // MD / CRNA
  concurrentLimit: number;
  shift: { start: string; end: string };
  blocks?: string[]; // reserved blocks
}

export interface Nurse {
  id: string;
  name: string;
  certs: string[];
  shift: { start: string; end: string };
  concurrentLimit: number;
}

// ---- Gates -------------------------------------------------------------------

export type GateState = "locked" | "pending" | "passed" | "blocked";

export type GateKey =
  | "prep"
  | "labs"
  | "npo"
  | "auth"
  | "resources"
  | "anesthesia";

export interface Gate {
  key: GateKey;
  label: string;
  state: GateState;
  status: string; // human status, e.g. "Acknowledged"
  detail: string; // one-line explanation w/ the fix
  timestamps?: { label: string; value: string }[];
  channel?: string;
}

// ---- Bookings ----------------------------------------------------------------

export type BookingStatus = "Draft" | "Pending" | "Confirmed" | "Waitlisted" | "Hold" | "Cancelled";

export type RiskLevel = "Low" | "Medium" | "High";

export interface Patient {
  id: string;
  name: string;
  dob: string;
  mrn: string;
  phone: string;
  language: string;
  insurer: string;
  plan: string;
  problems: string[];
  meds: string[];
  allergies: string[];
}

export interface CommEvent {
  id: string;
  at: string; // ISO
  channel: "SMS" | "Email" | "Voice" | "Portal";
  direction: "out" | "in";
  label: string;
  body: string;
  status: "delivered" | "opened" | "replied" | "failed" | "queued";
}

export interface Booking {
  id: string;
  patient: Patient;
  procedureId: string;
  provider: string;
  date: string; // ISO date "2026-06-24"
  start: string; // "09:00"
  durationMin: number;
  status: BookingStatus;
  roomId?: string;
  scopeId?: string;
  anesthesiaId?: string;
  nurseIds: string[];
  gates: Gate[];
  cancellationRisk: { level: RiskLevel; confidence: number; reason: string };
  prepScore: number; // 0-100
  comms: CommEvent[];
  interventions: { at: string; by: string; outcome: string }[];
  waitlistFor?: string; // requested time when waitlisted
  createdAt: string;
}

// ---- Orchestration -----------------------------------------------------------

export interface ResourceConflict {
  resource: "Room" | "Scope" | "Anesthesia" | "Nursing";
  blocked: boolean;
  reason: string;
  candidate?: string; // chosen resource id when available
}

export interface OrchestrationResult {
  ok: boolean;
  conflicts: ResourceConflict[];
  reservation?: {
    roomId: string;
    scopeId: string;
    anesthesiaId?: string;
    nurseIds: string[];
  };
  nextAvailable?: { date: string; start: string; reason: string };
}

// ---- AI (Steer Studio) -------------------------------------------------------

export interface SlotRecommendation {
  date: string;
  start: string;
  roomId: string;
  scopeId: string;
  confidence: number;
  reasoning: string[];
}
