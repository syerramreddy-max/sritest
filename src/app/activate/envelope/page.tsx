import type { Metadata } from "next";
import Link from "next/link";
import { TRIAL_PROGRAM, DEMO_RECIPIENT } from "@/lib/clinTrial";
import s from "./envelope.module.css";

export const metadata: Metadata = {
  title: "Invitation preview — Steer Health ClinTrials",
  description: "Preview the SMS and email envelopes recipients receive.",
  robots: { index: false, follow: false },
};

/**
 * A demo page that renders both "envelopes" — the SMS and the email — exactly
 * as a recipient would see them, each linking into the secure activation app.
 * The production-ready, copy-pasteable source lives in /envelopes.
 */
export default function EnvelopePreviewPage() {
  const p = TRIAL_PROGRAM;
  const name = DEMO_RECIPIENT.firstName;
  const link = "/activate?t=demo";

  return (
    <div className={s.page}>
      <div className={s.head}>
        <h1>The invitation envelope</h1>
        <p>
          This is the notification recipients receive — designed to feel personal
          and trustworthy, and embeddable in both SMS and email. Tapping the link
          opens the secure activation experience.
        </p>
      </div>

      <div className={s.grid}>
        {/* SMS */}
        <div className={s.col}>
          <h2>SMS</h2>
          <div className={s.phone}>
            <div className={s.phoneScreen}>
              <div className={s.smsHeader}>
                <div className={s.smsAvatar} aria-hidden>
                  ✚
                </div>
                <div className={s.smsName}>Steer Health</div>
              </div>
              <div className={s.smsBody}>
                <div className={s.bubble}>
                  Steer Health: Hi {name}, you may qualify for {p.name}. See your
                  benefits (secure):{" "}
                  <Link href={link}>steerhealth.io/activate</Link>
                  <br />
                  Reply STOP to opt out.
                </div>
                <div className={s.smsTime}>now</div>
              </div>
            </div>
          </div>
          <p className={s.tapNote}>
            No personal health details in the text itself — the link gates
            everything behind identity verification.
            <br />
            <Link className={s.openBtn} href={link}>
              Open the activation →
            </Link>
          </p>
        </div>

        {/* Email */}
        <div className={s.col}>
          <h2>Email</h2>
          <div className={s.emailFrame}>
            <div className={s.emailBar}>
              <div>
                <strong>Steer Health ClinTrials</strong> &lt;research@steerhealth.io&gt;
              </div>
              <div>You&apos;ve been matched to {p.name}</div>
            </div>
            <div className={s.emailCanvas}>
              <div className={s.eCard}>
                <div className={s.eBrand}>
                  <span className={s.name}>✚ Steer Health</span>
                  <span className={s.eTag}>ClinTrials</span>
                </div>
                <div className={s.eHero}>
                  <span className={s.eBadge}>🔬 Research invitation</span>
                  <h3>You&apos;ve been matched to {p.name}</h3>
                  <p>
                    A {p.condition} research program may be a fit for you. See the
                    benefits after a quick, secure identity check.
                  </p>
                </div>
                <ul className={s.eList}>
                  <li>💵 &nbsp;<strong>{p.compensation}</strong></li>
                  <li>🩺 &nbsp;No-cost study visits, tests &amp; medication</li>
                  <li>🔒 &nbsp;HIPAA-secured · IRB-approved · voluntary</li>
                </ul>
                <div className={s.eCta}>
                  <Link className={s.eBtn} href={link}>
                    Verify &amp; view your program →
                  </Link>
                </div>
                <div className={s.eFoot}>
                  Powered by Steer Health ClinTrials · {p.irb}. Not medical
                  advice. Participation is voluntary. Unsubscribe anytime.
                </div>
              </div>
            </div>
          </div>
          <p className={s.tapNote}>
            Copy-pasteable source: <code>envelopes/clintrial-invite.email.html</code>
          </p>
        </div>
      </div>

      <Link className={s.backLink} href={link}>
        → Go to the secure activation app
      </Link>
    </div>
  );
}
