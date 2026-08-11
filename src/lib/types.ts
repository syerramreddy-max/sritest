/**
 * SteerNotes V2.0 — domain types.
 *
 * These interfaces model an Active Clinical Intelligence encounter: the AI note,
 * staged CPOE orders, deterministic Level 2 billing output, and CDS care gaps.
 *
 * SAFETY: Every order-bearing entity carries an `OrderStatus`. Per FDA SaMD
 * posture, the platform only ever STAGES orders as "draft". There is no
 * "signed"/"active" state in this MVP — signing happens downstream in the EHR by
 * a licensed clinician, never inside SteerNotes.
 */

/** The only statuses SteerNotes may assign. No "signed"/"active" — by design. */
export type OrderStatus = "draft" | "staged";

/** Supported clinical care settings. Drives note tabs and context-aware UI. */
export type CareSetting =
  | "Emergency_Room"
  | "Urgent_Care"
  | "Inpatient"
  | "Specialty";

export type MdmRisk = "low" | "moderate" | "high";

/** A span of note text that justifies a downstream artifact (ICD code, CDI nudge). */
export interface NoteHighlight {
  id: string;
  text_to_highlight: string;
  /** Either an ICD-10 code this text justifies, or the sentinel "CDI_Nudge". */
  justifies: string;
}

export interface ClinicalNote {
  text: string;
  mdm_risk: MdmRisk;
  highlights: NoteHighlight[];
}

export interface Medication {
  id: string;
  name: string;
  dose: string;
  route: string;
  frequency: string;
  status: OrderStatus;
}

export interface Lab {
  id: string;
  name: string;
  loinc: string;
  status: OrderStatus;
}

export interface Referral {
  id: string;
  name: string;
  reason: string;
  status: OrderStatus;
}

export interface CpoeStaging {
  medications: Medication[];
  labs: Lab[];
  referrals: Referral[];
}

/** The three E&M complexity drivers (2021 AMA MDM guidelines). */
export interface EmCodeVariables {
  problems: "minimal" | "low" | "moderate" | "high";
  data: "minimal" | "low" | "moderate" | "high";
  risk: "minimal" | "low" | "moderate" | "high";
}

export interface Icd10Code {
  code: string;
  description: string;
  /** Links this code back to the note span that justifies it. */
  highlight_id?: string;
}

export interface CptCode {
  code: string;
  description: string;
}

export interface CdiNudge {
  text: string;
  highlight_id?: string;
}

export interface Level2Biller {
  em_code_variables: EmCodeVariables;
  icd_10_cm: Icd10Code[];
  cpt?: CptCode[];
  cdi_nudges: CdiNudge[];
}

export type CareGapStatus = "overdue" | "due" | "satisfied";

export interface CareGap {
  id: string;
  type: string;
  measure: string;
  status: CareGapStatus;
  action_available: string;
}

/** The full encounter payload that seeds the application state. */
export interface Encounter {
  encounter_id: string;
  setting: CareSetting;
  clinical_note: ClinicalNote;
  cpoe_staging: CpoeStaging;
  level_2_biller: Level2Biller;
  care_gaps: CareGap[];
}

/** Patient banner metadata (mock, non-PHI). */
export interface PatientInfo {
  name: string;
  age: number;
  sex: string;
  mrn: string;
}

/** A union of every order type the CPOE pane can stage, for generic handlers. */
export type OrderKind = "medication" | "lab" | "referral";
