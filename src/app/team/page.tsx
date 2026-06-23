"use client";

import PageHeader from "@/components/PageHeader";

const ROLES = [
  { role: "GI Scheduler", perms: "Create/edit bookings, view all resources, trigger communications, view gate status" },
  { role: "Charge Nurse", perms: "Scheduler + approve gate overrides, manage nursing assignments, Prep Compliance Center" },
  { role: "Endoscopy Suite Director", perms: "Charge Nurse + resource configuration, analytics, user management (site)" },
  { role: "Anesthesia Coordinator", perms: "Manage anesthesia calendar, provider availability, pre-assessment records" },
  { role: "Sterile Processing Tech", perms: "Update scope status, log reprocessing cycles, flag scopes for repair" },
  { role: "Revenue Cycle Analyst", perms: "Manage insurance auth gates, billing status, financial communications" },
  { role: "Practice Administrator", perms: "Full admin: all configurations, all sites, integrations, user management" },
  { role: "Read-Only Observer", perms: "View all without edit (attending physicians, QA reviewers)" },
];

const TEAM = [
  { name: "Grace Lin", role: "Charge Nurse", site: "Main Endo Suite" },
  { name: "Dr. Lena Ford", role: "Anesthesia Coordinator", site: "Main Endo Suite" },
  { name: "T. Nguyen", role: "Sterile Processing Tech", site: "Reprocessing" },
  { name: "Sofia Marin", role: "GI Scheduler", site: "Multi-site" },
  { name: "R. Patterson", role: "Revenue Cycle Analyst", site: "Billing" },
  { name: "Dr. Amir Khan", role: "Endoscopy Suite Director", site: "Main Endo Suite" },
];

export default function Team() {
  return (
    <>
      <PageHeader breadcrumb="Configuration" title="Team & Roles" actions={<button className="btn btn-primary">Invite Member</button>} />
      <div className="page-body">
        <div className="grid grid-2">
          <div className="card">
            <div className="card-head"><h3>Team Members</h3></div>
            <table className="table">
              <thead><tr><th>Name</th><th>Role</th><th>Site</th></tr></thead>
              <tbody>
                {TEAM.map((t) => (
                  <tr key={t.name}><td style={{ fontWeight: 600, color: "var(--steer-navy)" }}>{t.name}</td><td><span className="badge badge-teal">{t.role}</span></td><td>{t.site}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <div className="card-head"><h3>Roles &amp; Permissions (RBAC)</h3></div>
            <div className="card-pad">
              {ROLES.map((r) => (
                <div key={r.role} style={{ paddingBottom: 12, marginBottom: 12, borderBottom: "1px solid var(--steer-border)" }}>
                  <div style={{ fontWeight: 700, color: "var(--steer-navy)" }}>{r.role}</div>
                  <div className="muted" style={{ fontSize: 13 }}>{r.perms}</div>
                </div>
              ))}
              <p className="hint">Auth: JWT + refresh tokens, SSO via SAML 2.0 (Epic, hospital AD). Sessions auto-lock after 15 min of inactivity.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
