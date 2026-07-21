"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DEMO_RECIPIENT, TRIAL_PROGRAM, type Recipient, type TrialProgram } from "@/lib/clinTrial";
import InviteScreen from "./InviteScreen";
import VerifyScreen from "./VerifyScreen";
import BenefitsScreen from "./BenefitsScreen";
import s from "./activate.module.css";

type Stage = "invite" | "verify" | "benefits";

function ActivateFlow() {
  const params = useSearchParams();
  // The envelope link carries an opaque token. In the demo we resolve it to the
  // demo recipient regardless of value; production looks it up on the server.
  const token = params.get("t") ?? DEMO_RECIPIENT.token;

  const [stage, setStage] = useState<Stage>("invite");
  const [verified, setVerified] = useState<{
    recipient: Recipient;
    program: TrialProgram;
  } | null>(null);

  // Pre-verification we only know non-sensitive envelope metadata.
  const recipient = verified?.recipient ?? DEMO_RECIPIENT;
  const program = verified?.program ?? TRIAL_PROGRAM;

  return (
    <div className={s.shell}>
      <div className={s.brandbar}>
        <span className={s.brandLogo}>
          <span className={s.brandMark} aria-hidden>
            ✚
          </span>
          Steer Health
        </span>
        <span className={s.brandTag}>ClinTrials</span>
      </div>

      <div className={`${s.card} ${stage === "benefits" ? s.cardWide : ""}`} key={stage}>
        {stage === "invite" && (
          <InviteScreen
            recipient={recipient}
            program={program}
            onContinue={() => setStage("verify")}
          />
        )}
        {stage === "verify" && (
          <VerifyScreen
            token={token}
            maskedContact={recipient.maskedContact}
            onVerified={(data) => {
              setVerified(data);
              setStage("benefits");
            }}
            onBack={() => setStage("invite")}
          />
        )}
        {stage === "benefits" && verified && (
          <BenefitsScreen recipient={verified.recipient} program={verified.program} />
        )}
      </div>

      <p className={s.legal}>
        Powered by <strong>Steer Health ClinTrials</strong> · {program.irb}. This
        message was sent to a patient who may be eligible for research. It is not
        medical advice. Participation is voluntary and you may opt out at any
        time. Reply STOP to unsubscribe.
      </p>
    </div>
  );
}

export default function ActivatePage() {
  return (
    <Suspense fallback={null}>
      <ActivateFlow />
    </Suspense>
  );
}
