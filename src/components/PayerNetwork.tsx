"use client";

import { useMemo, useState } from "react";
import {
  COVERAGE_TYPES,
  PAYERS,
  operatingStates,
  type CoverageType,
  type LineOfBusiness,
  type Payer,
} from "@/lib/payers";

const LINES: LineOfBusiness[] = ["Medical", "Dental", "Vision", "Medicare", "Medicaid"];

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "Washington, D.C.",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan",
  MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey",
  NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota",
  OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

function matchesSearch(payer: Payer, q: string): boolean {
  if (!q) return true;
  const needle = q.toLowerCase();
  if (payer.name.toLowerCase().includes(needle)) return true;
  if (payer.id.toLowerCase().includes(needle)) return true;
  return (payer.aka ?? []).some((a) => a.toLowerCase().includes(needle));
}

export default function PayerNetwork() {
  const [query, setQuery] = useState("");
  const [coverage, setCoverage] = useState<CoverageType | "All">("All");
  const [line, setLine] = useState<LineOfBusiness | "All">("All");
  const [state, setState] = useState<string>("All");

  const states = useMemo(() => operatingStates(), []);

  const results = useMemo(() => {
    return PAYERS.filter((p) => {
      if (!matchesSearch(p, query)) return false;
      if (coverage !== "All" && !p.coverage.includes(coverage)) return false;
      if (line !== "All" && p.line !== line) return false;
      if (state !== "All" && !(p.states.includes(state) || p.states.includes("National"))) {
        return false;
      }
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [query, coverage, line, state]);

  const hasFilters = query || coverage !== "All" || line !== "All" || state !== "All";

  return (
    <section className="pn">
      <div className="pn-controls">
        <div className="pn-search">
          <span className="pn-search-icon" aria-hidden>
            ⌕
          </span>
          <input
            type="search"
            placeholder="Search by payer name, payer ID, or alias…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search payers"
          />
        </div>

        <div className="pn-filters">
          <label className="pn-filter">
            <span>Transaction</span>
            <select
              value={coverage}
              onChange={(e) => setCoverage(e.target.value as CoverageType | "All")}
            >
              <option value="All">All transactions</option>
              {COVERAGE_TYPES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} ({c.x12})
                </option>
              ))}
            </select>
          </label>

          <label className="pn-filter">
            <span>Line of business</span>
            <select value={line} onChange={(e) => setLine(e.target.value as LineOfBusiness | "All")}>
              <option value="All">All lines</option>
              {LINES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>

          <label className="pn-filter">
            <span>State</span>
            <select value={state} onChange={(e) => setState(e.target.value)}>
              <option value="All">All states</option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {STATE_NAMES[s] ?? s}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="pn-resultbar">
        <strong>{results.length.toLocaleString()}</strong>{" "}
        {results.length === 1 ? "payer" : "payers"} match
        {hasFilters && (
          <button
            type="button"
            className="pn-clear"
            onClick={() => {
              setQuery("");
              setCoverage("All");
              setLine("All");
              setState("All");
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="pn-empty">
          <p>No payers match your search.</p>
          <p className="pn-empty-sub">
            Don&apos;t see your payer? Steer connects to thousands more — reach out and we&apos;ll
            confirm coverage.
          </p>
        </div>
      ) : (
        <div className="pn-tablewrap" role="region" aria-label="Supported payers" tabIndex={0}>
          <table className="pn-table">
            <thead>
              <tr>
                <th scope="col">Payer</th>
                <th scope="col">Payer ID</th>
                <th scope="col">Line</th>
                <th scope="col">Supported transactions</th>
                <th scope="col">States</th>
              </tr>
            </thead>
            <tbody>
              {results.map((p) => (
                <tr key={p.id + p.name}>
                  <td>
                    <div className="pn-payer-name">{p.name}</div>
                    {p.aka && p.aka.length > 0 && (
                      <div className="pn-payer-aka">aka {p.aka.join(", ")}</div>
                    )}
                  </td>
                  <td>
                    <code className="pn-id">{p.id}</code>
                  </td>
                  <td>
                    <span className={`pn-line pn-line-${p.line.toLowerCase()}`}>{p.line}</span>
                  </td>
                  <td>
                    <div className="pn-cov">
                      {COVERAGE_TYPES.map((c) => {
                        const on = p.coverage.includes(c.id);
                        return (
                          <span
                            key={c.id}
                            className={`pn-cov-dot ${on ? "on" : "off"}`}
                            title={`${c.id} (${c.x12}) — ${on ? "Supported" : "Not available"}`}
                          >
                            {c.id}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                  <td className="pn-states">
                    {p.states.includes("National")
                      ? "National"
                      : p.states.join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
