"use client";

import { useEffect, useState } from "react";
import { regionLabel } from "@/lib/bodyRegions";
import { categoryLabel, triageLevelLabel } from "@/lib/triage";
import type { IntakeSubmission, MatchResult, Provider, TriageResult } from "@/lib/types";

interface Props {
  submission: IntakeSubmission;
  onSubmitted: (referralMessage: string, provider: Provider, triage: TriageResult) => void;
}

function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function fmtAvailability(iso?: string): string {
  if (!iso) return "Next available shortly";
  const d = new Date(iso);
  return `Next available ${d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  })}`;
}

export default function ReviewSubmitStep({ submission, onSubmitted }: Props) {
  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      setError(null);
      try {
        const tRes = await fetch("/api/triage", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ pain: submission.pain, injury: submission.injury }),
        });
        if (!tRes.ok) throw new Error((await tRes.json()).error ?? "Triage failed");
        const { triage: t } = (await tRes.json()) as { triage: TriageResult };
        if (cancelled) return;
        setTriage(t);

        const mRes = await fetch("/api/match", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ triage: t, zipCode: submission.patient.zipCode }),
        });
        if (!mRes.ok) throw new Error((await mRes.json()).error ?? "Provider match failed");
        const m = (await mRes.json()) as MatchResult;
        if (cancelled) return;
        setMatch(m);
        setSelectedProvider(m.providers[0]?.id ?? null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [submission]);

  async function submit() {
    if (!selectedProvider || !triage || !match) return;
    const provider = match.providers.find((p) => p.id === selectedProvider);
    if (!provider) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ submission, providerId: selectedProvider }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Submission failed");
      onSubmitted(data.referral.message as string, provider, data.triage as TriageResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="panel" style={{ textAlign: "center", padding: 40 }}>
        <div className="spinner" style={{ borderTopColor: "var(--brand)", borderColor: "var(--brand-light)" }} />
        <p style={{ color: "var(--muted)" }}>Reviewing your answers and finding the right specialist…</p>
      </div>
    );
  }

  if (error && !triage) {
    return (
      <div className="panel">
        <div className="triage-banner triage-emergent">
          <strong>We hit a snag.</strong>
          <p style={{ margin: "6px 0 0" }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel">
      {triage && (
        <div className={`triage-banner triage-${triage.level}`}>
          <span className="triage-level-pill">{triageLevelLabel(triage.level)}</span>
          <h2>{triage.headline}</h2>
          <p style={{ margin: 0 }}>{triage.recommendedAction}</p>
          <ul className="rationale">
            {triage.rationale.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
          <p style={{ margin: "10px 0 0", fontSize: 14 }}>
            <strong>Care match:</strong> {categoryLabel(triage.primaryCategory)} →{" "}
            {triage.recommendedSpecialty}
          </p>
        </div>
      )}

      {triage?.level === "emergent" ? (
        <div className="triage-banner triage-emergent">
          Because of the symptoms you reported, we are not booking a routine appointment. Please seek
          emergency care now.
        </div>
      ) : (
        <>
          <h3 style={{ margin: "8px 0 12px" }}>Choose your specialist</h3>
          {match?.providers.length === 0 && (
            <p style={{ color: "var(--muted)" }}>
              No in-network specialists found for your area yet — a care coordinator will reach out.
            </p>
          )}
          {match?.providers.map((p) => (
            <div
              key={p.id}
              className={`provider-card ${selectedProvider === p.id ? "selected" : ""}`}
              onClick={() => setSelectedProvider(p.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedProvider(p.id);
                }
              }}
            >
              <div className="provider-avatar">{initials(p.name)}</div>
              <div className="provider-meta">
                <div className="name">
                  {p.name}, {p.credentials}
                </div>
                <div className="spec">{p.specialty}</div>
                <div className="sub">
                  {p.clinicName} · {p.city}, {p.state}
                  {typeof p.distanceMiles === "number" ? ` · ${p.distanceMiles} mi` : ""}
                </div>
                <div className="provider-badges">
                  {p.acceptingNewPatients && <span className="badge green">Accepting new patients</span>}
                  <span className="badge">{fmtAvailability(p.nextAvailable)}</span>
                  {p.subSpecialties.slice(0, 2).map((s) => (
                    <span key={s} className="badge">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {match && (
            <p className="source-note">
              Provider results from {match.source === "steer-api" ? "the Steer provider network" : "the local demo directory (no Steer backend configured)"}.
            </p>
          )}

          {error && <div className="error" style={{ marginTop: 8 }}>{error}</div>}

          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 16 }}
            disabled={!selectedProvider || submitting}
            onClick={submit}
          >
            {submitting ? <span className="spinner" /> : "Confirm & submit injury"}
          </button>
        </>
      )}

      <details style={{ marginTop: 20 }}>
        <summary style={{ cursor: "pointer", color: "var(--muted)" }}>Review what you told us</summary>
        <ul className="summary-list" style={{ marginTop: 10 }}>
          <li>
            <span className="k">Areas</span>
            <span className="v">
              {submission.pain
                .map((p) => `${regionLabel(p.region)}${p.side !== "center" ? ` (${p.side})` : ""}`)
                .join(", ")}
            </span>
          </li>
          <li>
            <span className="k">Pain</span>
            <span className="v">{submission.injury.painLevel}/10</span>
          </li>
          <li>
            <span className="k">Onset</span>
            <span className="v">{submission.injury.onset}</span>
          </li>
          <li>
            <span className="k">Duration</span>
            <span className="v">{submission.injury.duration}</span>
          </li>
          <li>
            <span className="k">Patient</span>
            <span className="v">
              {submission.patient.firstName} {submission.patient.lastName}
            </span>
          </li>
        </ul>
      </details>
    </div>
  );
}
