import { BODY_REGIONS, CARE_CATEGORY_LABEL } from "./bodyRegions";
import type {
  CareCategory,
  InjuryDetails,
  PainSelection,
  RedFlag,
  TriageLevel,
  TriageResult,
} from "./types";

/**
 * FastTrackOrtho triage engine.
 *
 * This is a deterministic, auditable rules engine — NOT a diagnostic tool. It
 * classifies an intake into an urgency level and routes it to the most
 * appropriate ortho/spine specialty. Every decision returns a rationale so the
 * outcome can be reviewed by a clinician.
 *
 * Severity ranking, highest first.
 */
const LEVEL_RANK: Record<TriageLevel, number> = {
  emergent: 0,
  urgent: 1,
  "semi-urgent": 2,
  routine: 3,
  "self-care": 4,
};

/** Red flags that should send the patient to the ER immediately. */
const EMERGENT_FLAGS: RedFlag[] = ["bladder-bowel-loss", "saddle-numbness", "open-wound-bone"];

/** Red flags that warrant an urgent (24-48h) ortho evaluation. */
const URGENT_FLAGS: RedFlag[] = [
  "progressive-weakness",
  "unable-to-bear-weight",
  "visible-deformity",
  "fever-with-pain",
  "recent-cancer-history",
];

const RED_FLAG_LABEL: Record<RedFlag, string> = {
  "bladder-bowel-loss": "loss of bladder or bowel control",
  "saddle-numbness": "numbness in the groin/inner-thigh (saddle) area",
  "progressive-weakness": "worsening muscle weakness",
  "numbness-tingling": "numbness or tingling",
  "unable-to-bear-weight": "unable to bear weight",
  "visible-deformity": "visible deformity",
  "open-wound-bone": "open wound or exposed bone",
  "fever-with-pain": "fever along with the pain",
  "severe-night-pain": "severe pain at night",
  "recent-cancer-history": "recent history of cancer",
};

function higher(a: TriageLevel, b: TriageLevel): TriageLevel {
  return LEVEL_RANK[a] <= LEVEL_RANK[b] ? a : b;
}

/**
 * Determine the dominant care category. Spine wins ties because spinal
 * complaints carry the highest neurologic risk and drive routing.
 */
export function primaryCategory(pain: PainSelection[]): CareCategory {
  const counts = new Map<CareCategory, number>();
  for (const p of pain) {
    const cat = BODY_REGIONS[p.region].category;
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  if (counts.size === 0) return "spine";
  const priority: CareCategory[] = ["spine", "lower-extremity", "upper-extremity", "foot-ankle"];
  let best: CareCategory = "spine";
  let bestScore = -1;
  for (const cat of priority) {
    const score = counts.get(cat) ?? 0;
    if (score > bestScore) {
      best = cat;
      bestScore = score;
    }
  }
  return best;
}

/**
 * Pick the specific specialty within a care category, factoring in red flags
 * (e.g. neuro deficits route spine complaints to a spine surgeon).
 */
function recommendSpecialty(category: CareCategory, injury: InjuryDetails): string {
  const hasNeuroDeficit =
    injury.redFlags.includes("progressive-weakness") ||
    injury.redFlags.includes("numbness-tingling") ||
    injury.redFlags.includes("saddle-numbness") ||
    injury.redFlags.includes("bladder-bowel-loss");

  switch (category) {
    case "spine":
      return hasNeuroDeficit ? "Spine Surgery / Neurosurgery" : "Spine (Physiatry & Non-operative)";
    case "upper-extremity":
      return injury.mechanism === "sports"
        ? "Sports Medicine — Shoulder & Elbow"
        : "Hand & Upper Extremity";
    case "lower-extremity":
      return injury.mechanism === "sports"
        ? "Sports Medicine — Hip & Knee"
        : "Adult Reconstruction (Hip & Knee)";
    case "foot-ankle":
      return "Foot & Ankle";
  }
}

const HEADLINES: Record<TriageLevel, string> = {
  emergent: "This may be an emergency",
  urgent: "You should be seen urgently",
  "semi-urgent": "You should be seen soon",
  routine: "Let's get you scheduled with a specialist",
  "self-care": "This looks manageable with guided care",
};

const ACTIONS: Record<TriageLevel, string> = {
  emergent:
    "Call 911 or go to the nearest emergency department now. Do not wait for an appointment.",
  urgent:
    "We're prioritizing you for an urgent ortho evaluation within 24-48 hours. Connecting you with the right specialist now.",
  "semi-urgent":
    "We recommend being seen within about a week. We'll match you to an in-network specialist.",
  routine:
    "We'll connect you with the right ortho/spine specialist for a scheduled visit.",
  "self-care":
    "We'll share home-care guidance and offer a specialist visit if symptoms persist or worsen.",
};

const WINDOW_HOURS: Record<TriageLevel, number | null> = {
  emergent: null,
  urgent: 48,
  "semi-urgent": 24 * 7,
  routine: 24 * 21,
  "self-care": 24 * 42,
};

/**
 * Run triage over a completed intake. Pure function — deterministic and unit
 * testable.
 */
export function runTriage(pain: PainSelection[], injury: InjuryDetails): TriageResult {
  const rationale: string[] = [];
  const firedRedFlags: RedFlag[] = [];
  let level: TriageLevel = "self-care";

  // 1. Red-flag screening (highest priority).
  const emergent = injury.redFlags.filter((f) => EMERGENT_FLAGS.includes(f));
  const urgent = injury.redFlags.filter((f) => URGENT_FLAGS.includes(f));

  if (emergent.length > 0) {
    level = higher(level, "emergent");
    firedRedFlags.push(...emergent);
    rationale.push(
      `Emergency red flag(s) reported: ${emergent.map((f) => RED_FLAG_LABEL[f]).join(", ")}.`,
    );
  }
  if (urgent.length > 0) {
    level = higher(level, "urgent");
    firedRedFlags.push(...urgent);
    rationale.push(
      `Urgent red flag(s) reported: ${urgent.map((f) => RED_FLAG_LABEL[f]).join(", ")}.`,
    );
  }

  // 2. Pain severity.
  if (injury.painLevel >= 8) {
    level = higher(level, "urgent");
    rationale.push(`Severe pain reported (${injury.painLevel}/10).`);
  } else if (injury.painLevel >= 5) {
    level = higher(level, "semi-urgent");
    rationale.push(`Moderate pain reported (${injury.painLevel}/10).`);
  }

  // 3. Mechanism of injury.
  if (injury.mechanism === "auto-accident") {
    level = higher(level, "urgent");
    rationale.push("Pain following a motor-vehicle accident warrants prompt evaluation.");
  } else if (injury.mechanism === "fall" && injury.onset === "sudden-injury") {
    level = higher(level, "semi-urgent");
    rationale.push("Acute pain after a fall.");
  }

  // 4. Acute vs chronic onset.
  if (injury.onset === "sudden-injury" && injury.duration === "today") {
    level = higher(level, "semi-urgent");
    rationale.push("Acute injury within the last 24 hours.");
  }
  if (injury.duration === "chronic" || injury.duration === "months") {
    // Long-standing pain with no red flags is routine specialist care.
    level = higher(level, "routine");
    rationale.push("Long-standing symptoms suited to a scheduled specialist visit.");
  }

  // 5. Numbness/tingling without emergent features still merits a real visit.
  if (injury.redFlags.includes("numbness-tingling") && LEVEL_RANK[level] > LEVEL_RANK["semi-urgent"]) {
    level = higher(level, "semi-urgent");
    rationale.push("Numbness/tingling reported — neurologic symptoms should be evaluated.");
  }
  if (injury.redFlags.includes("severe-night-pain")) {
    firedRedFlags.push("severe-night-pain");
  }

  if (rationale.length === 0) {
    rationale.push("No red flags and low pain — appropriate for guided self-care with specialist backup.");
  }

  const category = primaryCategory(pain);
  const specialty = recommendSpecialty(category, injury);

  return {
    level,
    headline: HEADLINES[level],
    rationale,
    recommendedAction: ACTIONS[level],
    primaryCategory: category,
    recommendedSpecialty: specialty,
    targetWindowHours: WINDOW_HOURS[level],
    firedRedFlags: Array.from(new Set(firedRedFlags)),
  };
}

export function triageLevelLabel(level: TriageLevel): string {
  switch (level) {
    case "emergent":
      return "Emergency";
    case "urgent":
      return "Urgent (24-48h)";
    case "semi-urgent":
      return "Soon (within a week)";
    case "routine":
      return "Routine";
    case "self-care":
      return "Self-care";
  }
}

export function categoryLabel(category: CareCategory): string {
  return CARE_CATEGORY_LABEL[category];
}
