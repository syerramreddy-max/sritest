import { NextRequest, NextResponse } from "next/server";
import { runTriage } from "@/lib/triage";
import { SteerApiClient } from "@/lib/steerApi";
import { isNonEmptyString, validateInjury, validatePain, validatePatient } from "@/lib/validation";
import type { IntakeSubmission } from "@/lib/types";

export const runtime = "nodejs";

/**
 * POST /api/submit — final submission. Re-runs triage server-side (never trust
 * the client), then creates the referral with the selected provider.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { submission, providerId } = (body ?? {}) as Record<string, unknown>;
  const s = submission as IntakeSubmission | undefined;

  if (!s || !validatePain(s.pain) || !validateInjury(s.injury) || !validatePatient(s.patient)) {
    return NextResponse.json({ error: "Submission is incomplete or invalid" }, { status: 422 });
  }
  if (!s.mobileVerified) {
    return NextResponse.json({ error: "Mobile number must be verified" }, { status: 422 });
  }
  if (!isNonEmptyString(providerId)) {
    return NextResponse.json({ error: "providerId is required" }, { status: 422 });
  }

  // Authoritative server-side triage.
  const triage = runTriage(s.pain, s.injury);

  const client = new SteerApiClient();
  const result = await client.schedule({
    submission: s,
    triage,
    providerId: providerId as string,
  });

  return NextResponse.json({ triage, referral: result });
}
