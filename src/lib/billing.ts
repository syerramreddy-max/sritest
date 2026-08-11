import type { CareSetting, EmCodeVariables } from "./types";

/**
 * Deterministic Level 2 billing helpers.
 *
 * SteerNotes computes the E&M level with a transparent, auditable rule set — the
 * 2021 AMA "2-of-3" Medical Decision Making guideline — rather than an opaque
 * model call. Given three complexity drivers (Problems, Data, Risk), the overall
 * MDM level is the highest level met by at least TWO of the three drivers.
 */

export type MdmLevel = "straightforward" | "low" | "moderate" | "high";

const RANK: Record<EmCodeVariables[keyof EmCodeVariables], number> = {
  minimal: 1,
  low: 2,
  moderate: 3,
  high: 4,
};

const RANK_TO_LEVEL: Record<number, MdmLevel> = {
  1: "straightforward",
  2: "low",
  3: "moderate",
  4: "high",
};

/** E&M CPT code families per care setting, indexed by derived MDM level. */
const EM_CODE_FAMILIES: Record<
  CareSetting,
  { family: string; codes: Record<MdmLevel, string> }
> = {
  Emergency_Room: {
    family: "ED E&M",
    codes: { straightforward: "99281", low: "99282", moderate: "99284", high: "99285" },
  },
  Urgent_Care: {
    family: "Office/Outpatient E&M (est.)",
    codes: { straightforward: "99212", low: "99213", moderate: "99214", high: "99215" },
  },
  Inpatient: {
    family: "Initial Hospital Care",
    codes: { straightforward: "99221", low: "99221", moderate: "99222", high: "99223" },
  },
  Specialty: {
    family: "Office/Outpatient E&M (new)",
    codes: { straightforward: "99202", low: "99203", moderate: "99204", high: "99205" },
  },
};

export interface EmDerivation {
  level: MdmLevel;
  code: string;
  family: string;
  /** Human-readable audit trail of how the level was reached. */
  rationale: string;
}

/**
 * Derive the E&M level using the 2-of-3 MDM rule, then map it to the CPT code
 * appropriate for the active care setting.
 */
export function deriveEmCode(
  setting: CareSetting,
  vars: EmCodeVariables,
): EmDerivation {
  const ranks = [vars.problems, vars.data, vars.risk]
    .map((v) => RANK[v])
    .sort((a, b) => b - a);

  // The level met by at least two drivers is the 2nd-highest rank.
  const twoOfThreeRank = ranks[1];
  const level = RANK_TO_LEVEL[twoOfThreeRank];

  const { family, codes } = EM_CODE_FAMILIES[setting];

  const rationale = `2-of-3 MDM: Problems=${vars.problems}, Data=${vars.data}, Risk=${vars.risk} → overall ${level} (met by ≥2 drivers).`;

  return { level, code: codes[level], family, rationale };
}
