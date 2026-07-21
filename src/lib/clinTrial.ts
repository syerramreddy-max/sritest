/**
 * ClinTrials — Steer Health patient activation.
 *
 * A recipient receives a notification "envelope" (SMS or email) with a secure
 * activation link. They open it, verify their identity with date-of-birth + a
 * one-time passcode, and are then shown the benefits of the clinical-trial
 * program they've been matched to.
 *
 * Everything here is demo data with a DUMMY verifier. In production the trial
 * program, recipient identity, and OTP delivery/validation all come from the
 * Steer backend and the OTP is never returned to the client.
 */

export interface TrialBenefit {
  /** Emoji/icon shown on the benefit card. */
  icon: string;
  title: string;
  body: string;
}

export interface TrialCommitment {
  label: string;
  value: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface TrialProgram {
  /** Stable id used in links / analytics. */
  id: string;
  /** Public-facing program name. */
  name: string;
  /** One-line condition/area, e.g. "Type 2 Diabetes". */
  condition: string;
  /** Sponsoring site / health system. */
  site: string;
  /** IRB / ethics approval reference (adds trust). */
  irb: string;
  /** Short "why you're getting this" line. */
  tagline: string;
  /** Longer overview paragraph shown after verification. */
  overview: string;
  /** Phase label, e.g. "Phase III". */
  phase: string;
  /** Estimated stipend / compensation summary. */
  compensation: string;
  benefits: TrialBenefit[];
  commitments: TrialCommitment[];
  eligibility: string[];
  faqs: FaqItem[];
}

export interface Recipient {
  /** Opaque token embedded in the activation link. */
  token: string;
  firstName: string;
  /** Masked contact the OTP was "sent" to, e.g. "•••-•••-4821". */
  maskedContact: string;
  channel: "sms" | "email";
  programId: string;
}

/**
 * The demo clinical-trial program. Content is intentionally patient-friendly
 * and benefit-forward — this is the screen a recipient sees after they verify.
 */
export const TRIAL_PROGRAM: TrialProgram = {
  id: "sh-glp-2026",
  name: "The THRIVE Study",
  condition: "Type 2 Diabetes",
  site: "Steer Health Research Network",
  irb: "IRB #2026-0417 · Advarra",
  phase: "Phase III",
  tagline: "You've been matched to a research program that may be a fit for you.",
  overview:
    "The THRIVE Study is evaluating a once-weekly investigational treatment that aims to " +
    "improve blood-sugar control with fewer daily steps. Participation is completely voluntary, " +
    "you can stop at any time, and your regular care continues throughout.",
  compensation: "Up to $1,200 for time & travel",
  benefits: [
    {
      icon: "🩺",
      title: "Care from a dedicated team",
      body: "Regular check-ins with study physicians and nurses who get to know you and your health closely.",
    },
    {
      icon: "💊",
      title: "Early access to new treatment",
      body: "You may receive an investigational therapy years before it's widely available.",
    },
    {
      icon: "🧪",
      title: "No-cost study care & tests",
      body: "Study visits, lab work, and study medication are provided at no cost to you.",
    },
    {
      icon: "💵",
      title: "Compensation for your time",
      body: "Up to $1,200 to reimburse your time and travel over the course of the study.",
    },
    {
      icon: "🔒",
      title: "Your privacy is protected",
      body: "Your information is kept confidential and handled under HIPAA and IRB oversight.",
    },
    {
      icon: "🌍",
      title: "Advance care for everyone",
      body: "Your participation helps bring better treatments to millions living with diabetes.",
    },
  ],
  commitments: [
    { label: "Study length", value: "About 6 months" },
    { label: "Visits", value: "6 clinic visits" },
    { label: "Time per visit", value: "~60–90 min" },
    { label: "Telehealth", value: "Available" },
  ],
  eligibility: [
    "Adults 18 years or older",
    "Diagnosed with Type 2 Diabetes",
    "Not currently pregnant or breastfeeding",
    "Able to attend study visits at a Steer Health site or by telehealth",
  ],
  faqs: [
    {
      q: "Is this safe?",
      a: "Every study is reviewed and monitored by an independent ethics board (IRB). The study team explains all known risks before you decide, and you can withdraw at any time for any reason.",
    },
    {
      q: "Does it cost anything?",
      a: "No. Study-related visits, tests, and study medication are provided at no cost. You may also be compensated for your time and travel.",
    },
    {
      q: "Do I have to join?",
      a: "Not at all. Expressing interest simply lets a study coordinator reach out to answer your questions. Participation is always voluntary.",
    },
    {
      q: "What happens to my regular care?",
      a: "You keep your own doctor and your regular care continues. The study team coordinates with your existing providers.",
    },
  ],
};

/**
 * The demo recipient. In production this is resolved from the activation token
 * on the server. `token` matches the value the envelope templates link to.
 */
export const DEMO_RECIPIENT: Recipient = {
  token: "demo",
  firstName: "Alex",
  maskedContact: "•••-•••-4821",
  channel: "sms",
  programId: TRIAL_PROGRAM.id,
};

/** DUMMY one-time passcode accepted in the demo. */
export const DEMO_OTP = "123456";

export interface VerifyInput {
  token: string;
  /** ISO date string (YYYY-MM-DD) from the date input. */
  dateOfBirth: string;
  otp: string;
}

export type VerifyResult =
  | { ok: true; recipient: Recipient; program: TrialProgram }
  | { ok: false; error: string };

/**
 * DUMMY verifier. Accepts any well-formed date of birth (adult) plus the demo
 * OTP. This is the single choke-point that a real Steer identity/OTP service
 * would replace — the client never decides whether verification passed.
 */
export function verifyRecipient(input: VerifyInput): VerifyResult {
  const { dateOfBirth, otp } = input;

  if (!dateOfBirth) {
    return { ok: false, error: "Please enter your date of birth." };
  }
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) {
    return { ok: false, error: "That date of birth doesn't look right." };
  }
  if (!isAdult(dateOfBirth)) {
    return {
      ok: false,
      error: "You must be 18 or older to activate this program.",
    };
  }
  if (!/^\d{6}$/.test(otp)) {
    return { ok: false, error: "Enter the 6-digit passcode we sent you." };
  }
  if (otp !== DEMO_OTP) {
    return { ok: false, error: "That passcode didn't match. Please try again." };
  }

  return { ok: true, recipient: DEMO_RECIPIENT, program: TRIAL_PROGRAM };
}

/** True when `dateOfBirth` (YYYY-MM-DD) is at least 18 years in the past. */
export function isAdult(dateOfBirth: string, asOf: Date = new Date()): boolean {
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return false;
  let age = asOf.getFullYear() - dob.getFullYear();
  const m = asOf.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && asOf.getDate() < dob.getDate())) age--;
  return age >= 18 && age < 120;
}
