import { matchMockProviders } from "./mockDoctors";
import type { IntakeSubmission, MatchResult, Provider, TriageResult } from "./types";

/**
 * SteerApiClient — the single integration boundary between FastTrackOrtho and
 * the Steer Health backend.
 *
 * Configure via environment variables (see `.env.example`). When
 * `STEER_API_BASE_URL` is not set, every method transparently falls back to the
 * local mock provider directory so the whole flow works without a live backend.
 *
 * To go live, set STEER_API_BASE_URL + STEER_API_KEY and confirm the request /
 * response shapes below match the real endpoints (adjust mapping as needed).
 */
export interface SteerApiConfig {
  baseUrl?: string;
  apiKey?: string;
  orgId?: string;
  timeoutMs: number;
}

export function loadSteerConfig(): SteerApiConfig {
  return {
    baseUrl: process.env.STEER_API_BASE_URL?.trim() || undefined,
    apiKey: process.env.STEER_API_KEY?.trim() || undefined,
    orgId: process.env.STEER_ORG_ID?.trim() || undefined,
    timeoutMs: Number(process.env.STEER_API_TIMEOUT_MS) || 8000,
  };
}

export interface MatchRequest {
  triage: TriageResult;
  zipCode: string;
  limit?: number;
}

export interface ScheduleRequest {
  submission: IntakeSubmission;
  triage: TriageResult;
  providerId: string;
}

export interface ScheduleResult {
  referralId: string;
  status: "booked" | "pending-callback" | "queued";
  providerId: string;
  scheduledFor?: string;
  message: string;
  source: "steer-api" | "mock";
}

export class SteerApiClient {
  private readonly cfg: SteerApiConfig;

  constructor(cfg: SteerApiConfig = loadSteerConfig()) {
    this.cfg = cfg;
  }

  get isLive(): boolean {
    return Boolean(this.cfg.baseUrl);
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    if (!this.cfg.baseUrl) throw new Error("Steer API base URL is not configured");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.cfg.timeoutMs);
    try {
      const res = await fetch(`${this.cfg.baseUrl.replace(/\/$/, "")}${path}`, {
        ...init,
        signal: controller.signal,
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          ...(this.cfg.apiKey ? { authorization: `Bearer ${this.cfg.apiKey}` } : {}),
          ...(this.cfg.orgId ? { "x-steer-org-id": this.cfg.orgId } : {}),
          ...(init.headers ?? {}),
        },
      });
      if (!res.ok) {
        throw new Error(`Steer API ${path} responded ${res.status}`);
      }
      return (await res.json()) as T;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Find the right doctor for a triaged intake. Routes to the live Steer
   * provider-match endpoint when configured, otherwise the mock directory.
   */
  async matchProviders(req: MatchRequest): Promise<MatchResult> {
    const { triage, zipCode, limit = 3 } = req;

    if (this.isLive) {
      try {
        const body = {
          orgId: this.cfg.orgId,
          careCategory: triage.primaryCategory,
          specialty: triage.recommendedSpecialty,
          triageLevel: triage.level,
          targetWindowHours: triage.targetWindowHours,
          zipCode,
          limit,
        };
        const data = await this.request<{ providers: Provider[] }>("/v1/providers/match", {
          method: "POST",
          body: JSON.stringify(body),
        });
        return { providers: data.providers, source: "steer-api" };
      } catch (err) {
        // Fail open to mock so the patient flow is never blocked. The failure
        // is surfaced via the `source` field for observability.
        console.error("[SteerApiClient] matchProviders failed, using mock:", err);
      }
    }

    const providers = matchMockProviders({
      category: triage.primaryCategory,
      specialty: triage.recommendedSpecialty,
      zipCode,
      targetWindowHours: triage.targetWindowHours,
      limit,
    });
    return { providers, source: "mock" };
  }

  /**
   * Create the referral / appointment request in the Steer backend. Falls back
   * to a queued mock referral when no backend is configured.
   */
  async schedule(req: ScheduleRequest): Promise<ScheduleResult> {
    if (this.isLive) {
      try {
        const data = await this.request<Omit<ScheduleResult, "source">>("/v1/referrals", {
          method: "POST",
          body: JSON.stringify({
            orgId: this.cfg.orgId,
            providerId: req.providerId,
            triage: req.triage,
            patient: req.submission.patient,
            pain: req.submission.pain,
            injury: req.submission.injury,
          }),
        });
        return { ...data, source: "steer-api" };
      } catch (err) {
        console.error("[SteerApiClient] schedule failed, using mock:", err);
      }
    }

    return {
      referralId: `mock-${Date.now().toString(36)}`,
      status: "queued",
      providerId: req.providerId,
      message:
        "Your request has been received. A Steer care coordinator will reach out to confirm your appointment.",
      source: "mock",
    };
  }
}
