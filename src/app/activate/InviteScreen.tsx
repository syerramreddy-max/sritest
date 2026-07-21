"use client";

import type { Recipient, TrialProgram } from "@/lib/clinTrial";
import s from "./activate.module.css";

interface Props {
  recipient: Recipient;
  program: TrialProgram;
  onContinue: () => void;
}

/**
 * First screen a recipient lands on from the SMS/email envelope. It confirms
 * who the invite is for and what it's about, establishes trust, and sends them
 * into secure verification. No benefit details are shown until identity is
 * verified.
 */
export default function InviteScreen({ recipient, program, onContinue }: Props) {
  return (
    <>
      <div className={s.hero}>
        <span className={s.heroBadge}>🔬 Research invitation</span>
        <p className={s.heroEyebrow}>
          Hi {recipient.firstName}, {program.site} sent you this
        </p>
        <h1 className={s.heroTitle}>
          You&apos;ve been matched to {program.name}
        </h1>
        <p className={s.heroSub}>{program.tagline}</p>
        <div className={s.heroPills}>
          <span className={s.heroPill}>{program.condition}</span>
          <span className={s.heroPill}>{program.phase}</span>
          <span className={s.heroPill}>{program.compensation}</span>
        </div>
      </div>

      <div className={s.body}>
        <p className={s.lead}>
          To protect your privacy, we&apos;ll confirm it&apos;s really you before
          showing the program details. It only takes a moment.
        </p>

        <div className={s.trustRow}>
          <span className={s.trust}>🔒 HIPAA-secured</span>
          <span className={s.trust}>✅ {program.irb}</span>
          <span className={s.trust}>🙅 No obligation</span>
        </div>

        <div className={s.btnStack}>
          <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={onContinue}>
            Verify &amp; view your program →
          </button>
        </div>

        <p className={s.hint} style={{ textAlign: "center", marginTop: 14 }}>
          Sent securely to {recipient.maskedContact}. Participation is always
          voluntary — you can decline at any time.
        </p>
      </div>
    </>
  );
}
