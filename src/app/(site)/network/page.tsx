import type { Metadata } from "next";
import Link from "next/link";
import PayerNetwork from "@/components/PayerNetwork";
import SteerLogo from "@/components/SteerLogo";
import {
  COVERAGE_TYPES,
  PAYERS,
  operatingStates,
  totalConnections,
} from "@/lib/payers";

const payerCount = PAYERS.length;
const stateCount = operatingStates().length;
const connectionCount = totalConnections();

export const metadata: Metadata = {
  title: "Payer Network — Steer Health",
  description:
    `Search Steer Health's payer network of ${payerCount}+ medical, dental, vision, ` +
    `Medicare and Medicaid payers. Real-time eligibility, claims, claim status, ` +
    `remittance and prior authorization across ${stateCount} states.`,
  keywords: [
    "Steer Health payer network",
    "healthcare clearinghouse",
    "supported payers",
    "eligibility 270 271",
    "claims 837",
    "prior authorization 278",
    "payer ID lookup",
  ],
  alternates: { canonical: "/network" },
  openGraph: {
    title: "Steer Health Payer Network",
    description:
      `Search ${payerCount}+ connected payers — eligibility, claims, claim status, ` +
      `remittance and prior authorization in one network.`,
    type: "website",
  },
};

// Structured data so search engines can index this as a searchable dataset.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "Steer Health Payer Network",
  description:
    `Directory of payers connected to Steer Health for eligibility, claims, claim ` +
    `status, remittance and prior authorization transactions.`,
  keywords: ["payers", "healthcare clearinghouse", "eligibility", "claims", "prior authorization"],
  creator: { "@type": "Organization", name: "Steer Health", url: "https://steerhealth.io" },
};

export default function NetworkPage() {
  return (
    <main className="pn-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="pn-hero">
        <div className="pn-hero-inner">
          <span className="pn-eyebrow">Steer Health · Connectivity</span>
          <h1>The Steer Health Payer Network</h1>
          <p className="pn-lede">
            One connection to the payers that matter. Search every payer Steer supports for
            real-time eligibility, claims, claim status, remittance, and prior authorization —
            and see exactly which transactions are live for each.
          </p>

          <div className="pn-stats">
            <div className="pn-stat">
              <div className="pn-stat-num">{payerCount.toLocaleString()}+</div>
              <div className="pn-stat-label">Connected payers</div>
            </div>
            <div className="pn-stat">
              <div className="pn-stat-num">{COVERAGE_TYPES.length}</div>
              <div className="pn-stat-label">Transaction types</div>
            </div>
            <div className="pn-stat">
              <div className="pn-stat-num">{stateCount}</div>
              <div className="pn-stat-label">States covered</div>
            </div>
            <div className="pn-stat">
              <div className="pn-stat-num">{connectionCount.toLocaleString()}</div>
              <div className="pn-stat-label">Live connections</div>
            </div>
          </div>
        </div>
      </section>

      <section className="pn-transactions">
        <div className="pn-transactions-inner">
          {COVERAGE_TYPES.map((c) => (
            <div key={c.id} className="pn-tx-card">
              <div className="pn-tx-head">
                <span className="pn-tx-name">{c.id}</span>
                <code className="pn-tx-x12">{c.x12}</code>
              </div>
              <p>{c.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="pn-body">
        <PayerNetwork />
      </div>

      <section className="pn-cta">
        <div className="pn-cta-inner">
          <h2>Don&apos;t see your payer?</h2>
          <p>
            Steer connects to thousands of payers nationwide and adds new connections every week.
            If a payer isn&apos;t listed, our team will confirm coverage and get you live.
          </p>
          <Link className="btn btn-primary" href="https://steerhealth.io/contact">
            Talk to our team
          </Link>
        </div>
      </section>

      <footer className="pn-footer">
        <div className="pn-footer-brand">
          <SteerLogo />
        </div>
        <p>
          Payer IDs reflect commonly used clearinghouse IDs and may vary by submission channel.
          Confirm against each payer&apos;s current companion guide before production use.
        </p>
        <p>© {new Date().getFullYear()} Steer Health. All rights reserved.</p>
      </footer>
    </main>
  );
}
