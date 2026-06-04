// Shared domain types for FastTrackOrtho.

export type BodyView = "front" | "back";

export type Side = "left" | "right" | "center";

/** Stable identifier for an ortho/spine body region. */
export type RegionId =
  | "neck"
  | "shoulder"
  | "upper-arm"
  | "elbow"
  | "forearm"
  | "wrist-hand"
  | "upper-back"
  | "lower-back"
  | "hip"
  | "thigh"
  | "knee"
  | "lower-leg"
  | "ankle-foot";

/** Clinical category used to route a region to the right kind of specialist. */
export type CareCategory = "spine" | "upper-extremity" | "lower-extremity" | "foot-ankle";

export interface BodyRegion {
  id: RegionId;
  label: string;
  category: CareCategory;
  /** Views in which this region is selectable. */
  views: BodyView[];
}

/** A single place the patient says it hurts. */
export interface PainSelection {
  region: RegionId;
  side: Side;
  view: BodyView;
}

export type Onset = "sudden-injury" | "gradual" | "unknown";

export type Mechanism =
  | "fall"
  | "sports"
  | "auto-accident"
  | "lifting"
  | "repetitive-use"
  | "no-specific-injury"
  | "other";

export type DurationBucket = "today" | "this-week" | "weeks" | "months" | "chronic";

/** Red-flag symptoms that can escalate triage urgency. */
export type RedFlag =
  | "bladder-bowel-loss"
  | "saddle-numbness"
  | "progressive-weakness"
  | "numbness-tingling"
  | "unable-to-bear-weight"
  | "visible-deformity"
  | "open-wound-bone"
  | "fever-with-pain"
  | "severe-night-pain"
  | "recent-cancer-history";

export interface InjuryDetails {
  onset: Onset;
  mechanism: Mechanism;
  duration: DurationBucket;
  /** Pain on a 0-10 scale. */
  painLevel: number;
  redFlags: RedFlag[];
  notes?: string;
}

export interface PatientInfo {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO yyyy-mm-dd
  email?: string;
  zipCode: string;
  mobile: string; // E.164-ish, validated client side
}

export interface IntakeSubmission {
  pain: PainSelection[];
  injury: InjuryDetails;
  patient: PatientInfo;
  mobileVerified: boolean;
}

export type TriageLevel = "emergent" | "urgent" | "semi-urgent" | "routine" | "self-care";

export interface TriageResult {
  level: TriageLevel;
  /** Human-readable headline for the patient. */
  headline: string;
  /** Why this level was assigned (clinician + patient facing). */
  rationale: string[];
  /** Recommended action copy. */
  recommendedAction: string;
  /** Care category that best fits the primary complaint. */
  primaryCategory: CareCategory;
  /** Specific specialty to route to within the category. */
  recommendedSpecialty: string;
  /** Suggested appointment window in hours (max). null for emergent (ER now). */
  targetWindowHours: number | null;
  /** Flags that fired, for auditing. */
  firedRedFlags: RedFlag[];
}

export interface Provider {
  id: string;
  name: string;
  credentials: string; // e.g. "MD", "DO"
  specialty: string;
  subSpecialties: string[];
  category: CareCategory;
  clinicName: string;
  city: string;
  state: string;
  zipCode: string;
  distanceMiles?: number;
  nextAvailable?: string; // ISO datetime
  acceptingNewPatients: boolean;
  photoUrl?: string;
}

export interface MatchResult {
  providers: Provider[];
  /** Where the match came from: live Steer backend or local mock. */
  source: "steer-api" | "mock";
}
