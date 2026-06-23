"use client";

import PageHeader from "@/components/PageHeader";

const EHR = [
  { name: "Epic", proto: "FHIR R4 · direct API", status: "Connected", last: "2026-06-24 07:58", errors: 0 },
  { name: "Cerner / Oracle Health", proto: "FHIR R4", status: "Connected", last: "2026-06-24 07:55", errors: 0 },
  { name: "athenahealth", proto: "REST · Marketplace", status: "Connected", last: "2026-06-24 07:52", errors: 2 },
  { name: "Meditech Expanse", proto: "FHIR R4", status: "Idle", last: "2026-06-23 22:10", errors: 0 },
  { name: "eClinicalWorks", proto: "REST API", status: "Idle", last: "2026-06-23 21:40", errors: 0 },
];

const OTHER = [
  { name: "Clearinghouse — Eligibility (270/271)", status: "Connected", last: "2026-06-24 07:59", errors: 0 },
  { name: "Clearinghouse — Prior Auth (278)", status: "Connected", last: "2026-06-24 07:30", errors: 1 },
  { name: "Luna Voice (patient outreach)", status: "Connected", last: "2026-06-24 08:01", errors: 0 },
  { name: "SMS / Email gateway", status: "Connected", last: "2026-06-24 08:01", errors: 0 },
];

function badge(status: string, errors: number) {
  if (errors > 0) return <span className="badge badge-amber">{status} · {errors} errors</span>;
  if (status === "Connected") return <span className="badge badge-green">{status}</span>;
  return <span className="badge badge-grey">{status}</span>;
}

export default function IntegrationHealth() {
  return (
    <>
      <PageHeader breadcrumb="Configuration" title="Integration Health" />
      <div className="page-body">
        <div className="grid grid-4 mb">
          <div className="stat"><div className="label">EHR Connections</div><div className="value">{EHR.filter((e) => e.status === "Connected").length}/{EHR.length}</div><div className="sub good">live</div></div>
          <div className="stat"><div className="label">Retry Queue Depth</div><div className="value">3</div><div className="sub">exponential backoff</div></div>
          <div className="stat"><div className="label">Errors (24h)</div><div className="value" style={{ color: "var(--steer-amber)" }}>{EHR.reduce((s, e) => s + e.errors, 0) + OTHER.reduce((s, e) => s + e.errors, 0)}</div><div className="sub warn">surfaced for admin</div></div>
          <div className="stat"><div className="label">Uptime (30d)</div><div className="value" style={{ color: "var(--steer-green)" }}>99.96%</div><div className="sub good">target 99.9%</div></div>
        </div>

        <div className="card mb">
          <div className="card-head"><h3>EHR Platforms</h3></div>
          <table className="table">
            <thead><tr><th>Platform</th><th>Protocol</th><th>Last Sync</th><th>Status</th></tr></thead>
            <tbody>
              {EHR.map((e) => (
                <tr key={e.name}><td style={{ fontWeight: 600, color: "var(--steer-navy)" }}>{e.name}</td><td>{e.proto}</td><td className="mono">{e.last}</td><td>{badge(e.status, e.errors)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-head"><h3>Billing &amp; Communication</h3></div>
          <table className="table">
            <thead><tr><th>Integration</th><th>Last Activity</th><th>Status</th></tr></thead>
            <tbody>
              {OTHER.map((e) => (
                <tr key={e.name}><td style={{ fontWeight: 600, color: "var(--steer-navy)" }}>{e.name}</td><td className="mono">{e.last}</td><td>{badge(e.status, e.errors)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint mt">All PHI encrypted at rest (AES-256) and in transit (TLS 1.3). Every EHR transaction is logged with payload, timestamp, and success/failure status. BAAs in place with all third-party vendors.</p>
      </div>
    </>
  );
}
