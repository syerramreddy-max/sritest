"use client";

import type {
  DurationBucket,
  InjuryDetails,
  Mechanism,
  Onset,
  RedFlag,
} from "@/lib/types";

interface Props {
  value: InjuryDetails;
  onChange: (next: InjuryDetails) => void;
}

const ONSET_OPTIONS: { value: Onset; title: string; sub: string }[] = [
  { value: "sudden-injury", title: "Sudden injury", sub: "It started with a specific incident" },
  { value: "gradual", title: "Came on gradually", sub: "Built up over time" },
  { value: "unknown", title: "Not sure", sub: "I can't pinpoint it" },
];

const MECHANISM_OPTIONS: { value: Mechanism; title: string }[] = [
  { value: "fall", title: "Fall" },
  { value: "sports", title: "Sports / exercise" },
  { value: "auto-accident", title: "Auto accident" },
  { value: "lifting", title: "Lifting / twisting" },
  { value: "repetitive-use", title: "Repetitive use" },
  { value: "no-specific-injury", title: "No specific injury" },
  { value: "other", title: "Other" },
];

const DURATION_OPTIONS: { value: DurationBucket; title: string }[] = [
  { value: "today", title: "Today" },
  { value: "this-week", title: "This week" },
  { value: "weeks", title: "A few weeks" },
  { value: "months", title: "Months" },
  { value: "chronic", title: "Over a year" },
];

const RED_FLAGS: { value: RedFlag; label: string; danger?: boolean }[] = [
  { value: "bladder-bowel-loss", label: "Loss of bladder or bowel control", danger: true },
  { value: "saddle-numbness", label: "Numbness in the groin / inner thighs", danger: true },
  { value: "open-wound-bone", label: "Open wound or visible bone", danger: true },
  { value: "visible-deformity", label: "Visible deformity (limb looks bent/out of place)" },
  { value: "unable-to-bear-weight", label: "Unable to put weight on it / walk" },
  { value: "progressive-weakness", label: "Muscle weakness that is getting worse" },
  { value: "numbness-tingling", label: "Numbness or tingling" },
  { value: "fever-with-pain", label: "Fever along with the pain" },
  { value: "severe-night-pain", label: "Severe pain that wakes me at night" },
  { value: "recent-cancer-history", label: "Recent history of cancer" },
];

export default function DescribeInjuryStep({ value, onChange }: Props) {
  function set<K extends keyof InjuryDetails>(key: K, v: InjuryDetails[K]) {
    onChange({ ...value, [key]: v });
  }

  function toggleFlag(flag: RedFlag) {
    const has = value.redFlags.includes(flag);
    set("redFlags", has ? value.redFlags.filter((f) => f !== flag) : [...value.redFlags, flag]);
  }

  return (
    <div className="panel">
      <div className="field">
        <label>How did it start?</label>
        <div className="option-grid">
          {ONSET_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              className={`option-card ${value.onset === o.value ? "selected" : ""}`}
              onClick={() => set("onset", o.value)}
            >
              <div className="oc-title">{o.title}</div>
              <div className="oc-sub">{o.sub}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>What caused it?</label>
        <div className="option-grid">
          {MECHANISM_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              className={`option-card ${value.mechanism === o.value ? "selected" : ""}`}
              onClick={() => set("mechanism", o.value)}
            >
              <div className="oc-title">{o.title}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>How long have you had it?</label>
        <div className="option-grid">
          {DURATION_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              className={`option-card ${value.duration === o.value ? "selected" : ""}`}
              onClick={() => set("duration", o.value)}
            >
              <div className="oc-title">{o.title}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="pain">Pain level right now</label>
        <div className="slider-row">
          <input
            id="pain"
            type="range"
            min={0}
            max={10}
            value={value.painLevel}
            onChange={(e) => set("painLevel", Number(e.target.value))}
          />
          <span className="pain-value">{value.painLevel}/10</span>
        </div>
        <div className="hint">0 = no pain, 10 = worst imaginable</div>
      </div>

      <div className="field">
        <label>Do you have any of these symptoms?</label>
        <div className="checks">
          {RED_FLAGS.map((f) => {
            const on = value.redFlags.includes(f.value);
            return (
              <label key={f.value} className={`check ${on ? "on" : ""}`}>
                <input type="checkbox" checked={on} onChange={() => toggleFlag(f.value)} />
                <span className={f.danger ? "danger-flag" : ""}>{f.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="field">
        <label htmlFor="notes">Anything else you want the care team to know? (optional)</label>
        <textarea
          id="notes"
          rows={3}
          value={value.notes ?? ""}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="e.g. it clicks when I bend it, worse in the morning…"
        />
      </div>
    </div>
  );
}
