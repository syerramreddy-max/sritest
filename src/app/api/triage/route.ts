import { NextRequest, NextResponse } from "next/server";
import { runTriage } from "@/lib/triage";
import { validateInjury, validatePain } from "@/lib/validation";

export const runtime = "nodejs";

/** POST /api/triage — classify an intake and recommend a specialty. */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { pain, injury } = (body ?? {}) as Record<string, unknown>;
  if (!validatePain(pain)) {
    return NextResponse.json({ error: "Select at least one pain location" }, { status: 422 });
  }
  if (!validateInjury(injury)) {
    return NextResponse.json({ error: "Injury details are incomplete" }, { status: 422 });
  }

  const result = runTriage(pain, injury);
  return NextResponse.json({ triage: result });
}
