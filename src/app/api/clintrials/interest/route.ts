import { NextResponse } from "next/server";

/**
 * POST /api/clintrials/interest
 *
 * Records a recipient's response to the invitation (interested / question /
 * declined). In the demo this just acknowledges; in production it notifies the
 * study coordinator and updates the recipient's activation record on the Steer
 * backend.
 */
export async function POST(req: Request) {
  let body: { token?: string; response?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const response = String(body.response ?? "");
  const allowed = ["interested", "question", "declined"];
  if (!allowed.includes(response)) {
    return NextResponse.json({ ok: false, error: "Unknown response." }, { status: 400 });
  }

  const messages: Record<string, string> = {
    interested:
      "You're on the list. A study coordinator from the Steer Health Research Network will reach out within 1–2 business days.",
    question:
      "Thanks — a coordinator will call you to answer your questions. No commitment required.",
    declined:
      "No problem. You won't be contacted about this study. Thank you for taking a look.",
  };

  return NextResponse.json({ ok: true, message: messages[response] }, { status: 200 });
}
