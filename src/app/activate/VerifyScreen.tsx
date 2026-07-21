"use client";

import { useRef, useState } from "react";
import { DEMO_OTP, type Recipient, type TrialProgram } from "@/lib/clinTrial";
import s from "./activate.module.css";

interface Props {
  token: string;
  maskedContact: string;
  onVerified: (data: { recipient: Recipient; program: TrialProgram }) => void;
  onBack: () => void;
}

const OTP_LEN = 6;

/**
 * Secure gate: date of birth + 6-digit one-time passcode. The client collects
 * the two factors but does NOT decide whether they're valid — it posts them to
 * /api/clintrials/verify and only advances on a server 200. The demo OTP is
 * surfaced in a hint so the flow is exercisable without an SMS gateway.
 */
export default function VerifyScreen({ token, maskedContact, onVerified, onBack }: Props) {
  const [dob, setDob] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(OTP_LEN).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const otp = digits.join("");
  const canSubmit = dob !== "" && otp.length === OTP_LEN && !submitting;

  function setDigit(i: number, raw: string) {
    const cleaned = raw.replace(/\D/g, "");
    setError(null);

    if (cleaned.length > 1) {
      // Handles paste of a full code into any box.
      const next = Array(OTP_LEN).fill("");
      cleaned
        .slice(0, OTP_LEN)
        .split("")
        .forEach((d, idx) => (next[idx] = d));
      setDigits(next);
      const last = Math.min(cleaned.length, OTP_LEN) - 1;
      inputs.current[last]?.focus();
      return;
    }

    const next = [...digits];
    next[i] = cleaned;
    setDigits(next);
    if (cleaned && i < OTP_LEN - 1) inputs.current[i + 1]?.focus();
  }

  function onKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/clintrials/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, dateOfBirth: dob, otp }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "We couldn't verify that. Please try again.");
        setSubmitting(false);
        return;
      }
      onVerified({ recipient: data.recipient, program: data.program });
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className={s.body}>
      <p className={s.kicker}>Secure verification</p>
      <h2 className={s.h2}>Confirm it&apos;s you</h2>
      <p className={s.lead}>
        Enter your date of birth and the 6-digit passcode we sent to{" "}
        {maskedContact}.
      </p>

      <form onSubmit={submit} style={{ marginTop: 20 }}>
        <div className={s.field}>
          <label className={s.label} htmlFor="dob">
            Date of birth
          </label>
          <input
            id="dob"
            className={s.input}
            type="date"
            value={dob}
            max="2010-12-31"
            onChange={(e) => {
              setDob(e.target.value);
              setError(null);
            }}
            autoComplete="bday"
          />
        </div>

        <div className={s.field}>
          <label className={s.label}>One-time passcode</label>
          <div className={s.otpRow}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputs.current[i] = el;
                }}
                className={`${s.otpBox} ${d ? s.otpBoxFilled : ""}`}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={OTP_LEN}
                value={d}
                aria-label={`Passcode digit ${i + 1}`}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => onKeyDown(i, e)}
              />
            ))}
          </div>
          <div className={s.demoHint}>
            🧪 Demo mode — your passcode is <strong>{DEMO_OTP}</strong>. In
            production this arrives by SMS and is never shown here.
          </div>
        </div>

        {error && (
          <div className={s.error} role="alert">
            <span aria-hidden>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <div className={s.btnStack}>
          <button
            type="submit"
            className={`${s.btn} ${s.btnPrimary}`}
            disabled={!canSubmit}
          >
            {submitting ? (
              <>
                <span className={s.spinner} aria-hidden /> Verifying…
              </>
            ) : (
              "Unlock my program"
            )}
          </button>
          <button type="button" className={s.btnSubtle} onClick={onBack}>
            ← Back
          </button>
        </div>
      </form>

      <p className={s.hint} style={{ textAlign: "center", marginTop: 4 }}>
        🔒 Your date of birth is used only to confirm your identity and is never
        shared.
      </p>
    </div>
  );
}
