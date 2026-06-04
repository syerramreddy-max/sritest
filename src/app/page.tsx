"use client";

import { useMemo, useState } from "react";
import StepIndicator from "@/components/StepIndicator";
import PainLocationStep from "@/components/steps/PainLocationStep";
import DescribeInjuryStep from "@/components/steps/DescribeInjuryStep";
import AboutYouStep from "@/components/steps/AboutYouStep";
import VerifyMobileStep from "@/components/steps/VerifyMobileStep";
import ReviewSubmitStep from "@/components/steps/ReviewSubmitStep";
import { isValidMobile } from "@/lib/validation";
import type {
  InjuryDetails,
  IntakeSubmission,
  PainSelection,
  PatientInfo,
  Provider,
  TriageResult,
} from "@/lib/types";

const STEPS = [
  "Tap where it hurts",
  "Describe the injury",
  "Tell us about yourself",
  "Verify your mobile number",
  "Submit injury",
];

const EMPTY_INJURY: InjuryDetails = {
  onset: "sudden-injury",
  mechanism: "no-specific-injury",
  duration: "this-week",
  painLevel: 4,
  redFlags: [],
  notes: "",
};

const EMPTY_PATIENT: PatientInfo = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  email: "",
  zipCode: "",
  mobile: "",
};

interface Done {
  message: string;
  provider: Provider;
  triage: TriageResult;
}

export default function Home() {
  const [step, setStep] = useState(0);
  const [pain, setPain] = useState<PainSelection[]>([]);
  const [injury, setInjury] = useState<InjuryDetails>(EMPTY_INJURY);
  const [patient, setPatient] = useState<PatientInfo>(EMPTY_PATIENT);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  const submission: IntakeSubmission = useMemo(
    () => ({ pain, injury, patient, mobileVerified }),
    [pain, injury, patient, mobileVerified],
  );

  const canContinue = useMemo(() => {
    switch (step) {
      case 0:
        return pain.length > 0;
      case 1:
        return Boolean(injury.onset && injury.mechanism && injury.duration);
      case 2:
        return (
          patient.firstName.trim() !== "" &&
          patient.lastName.trim() !== "" &&
          patient.dateOfBirth !== "" &&
          /^\d{5}$/.test(patient.zipCode)
        );
      case 3:
        return isValidMobile(patient.mobile) && mobileVerified;
      default:
        return true;
    }
  }, [step, pain, injury, patient, mobileVerified]);

  function next() {
    if (!canContinue) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setShowErrors(false);
    setStep((s) => Math.max(s - 1, 0));
  }

  function cancel() {
    if (confirm("Cancel this submission? Your answers will be cleared.")) {
      setPain([]);
      setInjury(EMPTY_INJURY);
      setPatient(EMPTY_PATIENT);
      setMobileVerified(false);
      setDone(null);
      setStep(0);
    }
  }

  if (done) {
    return (
      <main className="main">
        <div className="panel">
          <div className="success-box">
            <div className="success-check">✓</div>
            <h1>Your injury has been submitted</h1>
            <p style={{ color: "var(--muted)" }}>{done.message}</p>
            <div className="triage-banner triage-self-care" style={{ textAlign: "left", marginTop: 20 }}>
              <p style={{ margin: 0 }}>
                <strong>Matched specialist:</strong> {done.provider.name}, {done.provider.credentials} —{" "}
                {done.provider.specialty}
              </p>
              <p style={{ margin: "6px 0 0" }}>
                <strong>{done.provider.clinicName}</strong> · {done.provider.city}, {done.provider.state}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              style={{ marginTop: 20 }}
              onClick={() => {
                setDone(null);
                setStep(0);
                setPain([]);
                setInjury(EMPTY_INJURY);
                setPatient(EMPTY_PATIENT);
                setMobileVerified(false);
              }}
            >
              Start a new submission
            </button>
          </div>
        </div>
        <p className="disclaimer">
          FastTrackOrtho provides care navigation, not a medical diagnosis. In an emergency call 911.
        </p>
      </main>
    );
  }

  return (
    <div className="layout">
      <StepIndicator steps={STEPS} current={step} />
      <main className="main">
        <button type="button" className="cancel-link" onClick={cancel}>
          Cancel submission ✕
        </button>

        <div className="step-head">
          <h1>{STEPS[step]}</h1>
          <p>{stepSubtitle(step)}</p>
        </div>

        {step === 0 && <PainLocationStep selections={pain} onChange={setPain} />}
        {step === 1 && <DescribeInjuryStep value={injury} onChange={setInjury} />}
        {step === 2 && <AboutYouStep value={patient} onChange={setPatient} showErrors={showErrors} />}
        {step === 3 && (
          <VerifyMobileStep
            mobile={patient.mobile}
            verified={mobileVerified}
            onMobileChange={(m) => setPatient((p) => ({ ...p, mobile: m }))}
            onVerifiedChange={setMobileVerified}
          />
        )}
        {step === 4 && (
          <ReviewSubmitStep
            submission={submission}
            onSubmitted={(message, provider, triage) => setDone({ message, provider, triage })}
          />
        )}

        <p className="disclaimer">
          FastTrackOrtho helps you reach the right ortho/spine specialist. It is not a diagnosis. If
          this is a medical emergency, call 911.
        </p>

        {step < 4 && (
          <div className="footer-bar">
            {step > 0 && (
              <button type="button" className="btn btn-outline" onClick={back}>
                Back
              </button>
            )}
            <button type="button" className="btn btn-primary" disabled={!canContinue} onClick={next}>
              Continue
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function stepSubtitle(step: number): string {
  switch (step) {
    case 0:
      return "Select every area where you feel pain. Drag the 3D model to rotate — or switch to 2D — to reach your back and spine.";
    case 1:
      return "A few quick questions help us gauge urgency and route you correctly.";
    case 2:
      return "We use this to create your record and find specialists near you.";
    case 3:
      return "We verify your number so the care team can reach you.";
    case 4:
      return "Here's your triage result and the best-matched specialists.";
    default:
      return "";
  }
}
