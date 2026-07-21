import { NextResponse } from "next/server";
import { verifyRecipient, type VerifyInput } from "@/lib/clinTrial";

/**
 * POST /api/clintrials/verify
 *
 * Verifies a recipient's identity (date of birth + one-time passcode) against
 * the activation token, then returns the trial program payload. Verification
 * runs entirely server-side — the client only receives the program details
 * once identity checks pass. In production this delegates to the Steer identity
 * and OTP services; the OTP is never sent back to the browser.
 */
export async function POST(req: Request) {
  let body: Partial<VerifyInput>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const result = verifyRecipient({
    token: String(body.token ?? ""),
    dateOfBirth: String(body.dateOfBirth ?? ""),
    otp: String(body.otp ?? ""),
  });

  if (!result.ok) {
    // 401: identity not confirmed. Deliberately generic to avoid leaking which
    // factor failed beyond the friendly message the verifier already returns.
    return NextResponse.json(result, { status: 401 });
  }

  return NextResponse.json(result, { status: 200 });
}
