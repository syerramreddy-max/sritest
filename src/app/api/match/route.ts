import { NextRequest, NextResponse } from "next/server";
import { SteerApiClient } from "@/lib/steerApi";
import { isNonEmptyString } from "@/lib/validation";
import type { TriageResult } from "@/lib/types";

export const runtime = "nodejs";

/** POST /api/match — find the right doctor(s) for a triage result. */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { triage, zipCode, limit } = (body ?? {}) as Record<string, unknown>;
  if (!triage || typeof triage !== "object" || !isNonEmptyString((triage as TriageResult).recommendedSpecialty)) {
    return NextResponse.json({ error: "A valid triage result is required" }, { status: 422 });
  }
  if (!isNonEmptyString(zipCode)) {
    return NextResponse.json({ error: "zipCode is required" }, { status: 422 });
  }

  const client = new SteerApiClient();
  const match = await client.matchProviders({
    triage: triage as TriageResult,
    zipCode: zipCode as string,
    limit: typeof limit === "number" ? limit : 3,
  });

  return NextResponse.json(match);
}
