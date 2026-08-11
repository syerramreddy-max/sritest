import type { CareSetting, Encounter, PatientInfo } from "./types";

/**
 * Seed encounter payload for the SteerNotes V2.0 MVP.
 *
 * This mirrors the shape a backend inference service would return: the AI note,
 * extracted CPOE candidates (all pre-staged as "draft"), the deterministic
 * Level 2 billing output, and CDS care gaps.
 */
export const mockEncounter: Encounter = {
  encounter_id: "89012-XYZ",
  setting: "Emergency_Room",
  clinical_note: {
    text: "Patient presents with atypical chest pain. \n14:02 - EKG performed showing NSR. \n14:15 - Aspirin 324mg administered. \nPatient also has a history of unspecified asthma.",
    mdm_risk: "high",
    highlights: [
      { id: "h1", text_to_highlight: "atypical chest pain", justifies: "R07.9" },
      { id: "h2", text_to_highlight: "unspecified asthma", justifies: "CDI_Nudge" },
    ],
  },
  cpoe_staging: {
    medications: [
      {
        id: "m1",
        name: "Lisinopril",
        dose: "10mg",
        route: "PO",
        frequency: "daily",
        status: "draft",
      },
    ],
    labs: [
      {
        id: "l1",
        name: "Comprehensive Metabolic Panel (CMP)",
        loinc: "24323-8",
        status: "draft",
      },
    ],
    referrals: [
      {
        id: "r1",
        name: "Cardiology Consult",
        reason: "Atypical chest pain evaluation",
        status: "draft",
      },
    ],
  },
  level_2_biller: {
    em_code_variables: { problems: "moderate", data: "minimal", risk: "high" },
    icd_10_cm: [
      { code: "R07.9", description: "Chest pain, unspecified", highlight_id: "h1" },
    ],
    cpt: [
      { code: "93000", description: "Electrocardiogram, routine ECG with interpretation" },
    ],
    cdi_nudges: [
      {
        text: "Specify exact severity (mild/moderate/severe) of asthma to improve risk adjustment.",
        highlight_id: "h2",
      },
    ],
  },
  care_gaps: [
    {
      id: "cg1",
      type: "USPSTF",
      measure: "Colorectal Cancer Screening",
      status: "overdue",
      action_available: "Stage GI Referral",
    },
  ],
};

/** Mock patient banner (non-PHI demo data). */
export const mockPatient: PatientInfo = {
  name: "Jane Doe",
  age: 65,
  sex: "F",
  mrn: "89012-XYZ",
};

/** Human-readable labels for each care setting. */
export const SETTING_LABELS: Record<CareSetting, string> = {
  Emergency_Room: "Emergency Room",
  Urgent_Care: "Urgent Care",
  Inpatient: "Inpatient",
  Specialty: "Specialty",
};

/**
 * Context-aware note tabs per setting. The Left Pane renders these dynamically
 * so the documentation surface matches the clinical workflow.
 */
export const SETTING_NOTE_TABS: Record<CareSetting, string[]> = {
  Emergency_Room: ["ED Provider Note", "MDM", "Reevaluation"],
  Urgent_Care: ["Visit Note", "MDM"],
  Inpatient: ["Admission H&P", "Daily Progress", "Discharge"],
  Specialty: ["Consult Note", "Assessment & Plan"],
};
