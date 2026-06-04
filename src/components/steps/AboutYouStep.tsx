"use client";

import type { PatientInfo } from "@/lib/types";

interface Props {
  value: PatientInfo;
  onChange: (next: PatientInfo) => void;
  showErrors: boolean;
}

export default function AboutYouStep({ value, onChange, showErrors }: Props) {
  function set<K extends keyof PatientInfo>(key: K, v: PatientInfo[K]) {
    onChange({ ...value, [key]: v });
  }

  const zipValid = /^\d{5}$/.test(value.zipCode);

  return (
    <div className="panel">
      <div className="grid-2">
        <div className="field">
          <label htmlFor="first">First name</label>
          <input
            id="first"
            value={value.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            autoComplete="given-name"
          />
          {showErrors && !value.firstName.trim() && <div className="error">Required</div>}
        </div>
        <div className="field">
          <label htmlFor="last">Last name</label>
          <input
            id="last"
            value={value.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            autoComplete="family-name"
          />
          {showErrors && !value.lastName.trim() && <div className="error">Required</div>}
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="dob">Date of birth</label>
          <input
            id="dob"
            type="date"
            value={value.dateOfBirth}
            onChange={(e) => set("dateOfBirth", e.target.value)}
            autoComplete="bday"
          />
          {showErrors && !value.dateOfBirth && <div className="error">Required</div>}
        </div>
        <div className="field">
          <label htmlFor="zip">ZIP code</label>
          <input
            id="zip"
            inputMode="numeric"
            maxLength={5}
            value={value.zipCode}
            onChange={(e) => set("zipCode", e.target.value.replace(/\D/g, ""))}
            autoComplete="postal-code"
            placeholder="78701"
          />
          <div className="hint">Used to find specialists near you.</div>
          {showErrors && !zipValid && <div className="error">Enter a 5-digit ZIP</div>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="email">Email (optional)</label>
        <input
          id="email"
          type="email"
          value={value.email ?? ""}
          onChange={(e) => set("email", e.target.value)}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <div className="hint">We&apos;ll send your appointment details here.</div>
      </div>
    </div>
  );
}
