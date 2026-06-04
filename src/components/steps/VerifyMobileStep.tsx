"use client";

import { useRef, useState } from "react";
import { isValidMobile, normalizeMobile } from "@/lib/validation";

interface Props {
  mobile: string;
  verified: boolean;
  onMobileChange: (m: string) => void;
  onVerifiedChange: (v: boolean) => void;
}

/**
 * Demo OTP flow. In production, "Send code" calls the Steer backend which
 * dispatches an SMS and verification happens server-side. Here we generate a
 * code locally and reveal it in a demo hint so the flow is fully exercisable
 * without an SMS gateway.
 */
export default function VerifyMobileStep({
  mobile,
  verified,
  onMobileChange,
  onVerifiedChange,
}: Props) {
  const [sentCode, setSentCode] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(["", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const mobileOk = isValidMobile(mobile);

  function sendCode() {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setSentCode(code);
    setDigits(["", "", "", ""]);
    onVerifiedChange(false);
    setError(null);
    inputs.current[0]?.focus();
  }

  function setDigit(i: number, v: string) {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    if (d && i < 3) inputs.current[i + 1]?.focus();

    const entered = next.join("");
    if (entered.length === 4) {
      if (entered === sentCode) {
        onVerifiedChange(true);
        setError(null);
      } else {
        setError("That code didn't match. Try again.");
        onVerifiedChange(false);
      }
    }
  }

  return (
    <div className="panel">
      <div className="field">
        <label htmlFor="mobile">Mobile number</label>
        <input
          id="mobile"
          type="tel"
          inputMode="tel"
          value={mobile}
          onChange={(e) => {
            onMobileChange(e.target.value);
            onVerifiedChange(false);
            setSentCode(null);
          }}
          autoComplete="tel"
          placeholder="(555) 123-4567"
        />
        {mobile && !mobileOk && <div className="error">Enter a valid mobile number</div>}
        {mobileOk && <div className="hint">We&apos;ll text a verification code to {normalizeMobile(mobile)}.</div>}
      </div>

      {!verified && (
        <button type="button" className="btn btn-outline" disabled={!mobileOk} onClick={sendCode}>
          {sentCode ? "Resend code" : "Send code"}
        </button>
      )}

      {sentCode && !verified && (
        <div className="field" style={{ marginTop: 20 }}>
          <label>Enter the 4-digit code</label>
          <div className="otp-inputs">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputs.current[i] = el;
                }}
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
                }}
              />
            ))}
          </div>
          {error && <div className="error">{error}</div>}
          <div className="hint" style={{ marginTop: 8 }}>
            Demo mode — your code is <strong>{sentCode}</strong>. (In production this is sent by SMS
            and never shown.)
          </div>
        </div>
      )}

      {verified && (
        <div className="triage-banner triage-self-care" style={{ marginTop: 16 }}>
          <strong>✓ Mobile number verified.</strong> You&apos;re all set to continue.
        </div>
      )}
    </div>
  );
}
