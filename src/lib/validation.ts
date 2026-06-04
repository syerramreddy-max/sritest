import type { InjuryDetails, PainSelection, PatientInfo } from "./types";

/** Lightweight runtime validation for API payloads (no external deps). */

export function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

export function validatePain(pain: unknown): pain is PainSelection[] {
  return (
    Array.isArray(pain) &&
    pain.length > 0 &&
    pain.every(
      (p) =>
        p &&
        typeof p === "object" &&
        isNonEmptyString((p as PainSelection).region) &&
        isNonEmptyString((p as PainSelection).side) &&
        isNonEmptyString((p as PainSelection).view),
    )
  );
}

export function validateInjury(injury: unknown): injury is InjuryDetails {
  if (!injury || typeof injury !== "object") return false;
  const i = injury as InjuryDetails;
  return (
    isNonEmptyString(i.onset) &&
    isNonEmptyString(i.mechanism) &&
    isNonEmptyString(i.duration) &&
    typeof i.painLevel === "number" &&
    i.painLevel >= 0 &&
    i.painLevel <= 10 &&
    Array.isArray(i.redFlags)
  );
}

const E164_LIKE = /^\+?[1-9]\d{7,14}$/;

export function normalizeMobile(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  // Assume US if 10 digits.
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return digits;
}

export function isValidMobile(raw: string): boolean {
  return E164_LIKE.test(normalizeMobile(raw));
}

export function validatePatient(patient: unknown): patient is PatientInfo {
  if (!patient || typeof patient !== "object") return false;
  const p = patient as PatientInfo;
  return (
    isNonEmptyString(p.firstName) &&
    isNonEmptyString(p.lastName) &&
    isNonEmptyString(p.dateOfBirth) &&
    isNonEmptyString(p.zipCode) &&
    isValidMobile(p.mobile ?? "")
  );
}
