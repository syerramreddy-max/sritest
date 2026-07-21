# Steer Health patient experiences

This repository hosts two patient-facing Steer Health experiences:

- **[Steer Health ClinTrials](#steer-health-clintrials--patient-activation)** — a
  secure clinical-trial **patient activation** flow launched from an SMS/email
  invitation (`/activate`).
- **FastTrackOrtho** — ortho & spine injury intake and triage (`/`, documented
  below).

---

# FastTrackOrtho

**Ortho & Spine injury intake and triage — by Steer Health.**

FastTrackOrtho is a patient-facing intake platform (inspired by tap-where-it-hurts
injury reporting flows) purpose-built for **orthopedics and spine**. A patient
points to where it hurts on a body map, answers a few structured questions, and
the platform:

1. **Triages** the complaint into an urgency level (emergent → self-care) using a
   deterministic, auditable red-flag rules engine, and
2. **Connects them to the right doctor** — routing to the correct ortho/spine
   sub-specialty and matching in-network providers through the Steer backend.

> ⚠️ FastTrackOrtho provides **care navigation, not a medical diagnosis**. The
> triage engine is a routing aid that always surfaces its rationale for clinician
> review. In an emergency, patients are told to call 911.

---

## The flow

| Step | Screen | What happens |
|------|--------|--------------|
| 1 | **Tap where it hurts** | Interactive front/back SVG body map with ortho/spine regions (cervical/thoracic/lumbar spine, shoulder, elbow, wrist/hand, hip, knee, ankle/foot). |
| 2 | **Describe the injury** | Onset, mechanism, duration, 0–10 pain, and a **red-flag** symptom screen. |
| 3 | **Tell us about yourself** | Name, DOB, ZIP (for provider proximity), email. |
| 4 | **Verify mobile number** | OTP verification (mocked in demo; backend-driven in production). |
| 5 | **Submit injury** | Server-side triage runs, the best-matched specialists are shown, and a referral is created. |

## Triage engine

`src/lib/triage.ts` is a pure, unit-tested function. Highlights:

- **Emergent** red flags (cauda equina signs, open fracture) → "call 911 / ER now", no booking.
- **Urgent** flags (progressive weakness, can't bear weight, deformity, auto-accident, severe pain) → 24–48h window.
- Severity, mechanism, onset and duration each contribute, taking the **highest** urgency.
- **Specialty routing** by body region + mechanism, e.g. spine + neuro deficit → *Spine Surgery / Neurosurgery*; sports knee → *Sports Medicine — Hip & Knee*.

Run the tests:

```bash
npm test
```

## Connecting the Steer backend

All backend integration goes through one boundary: **`src/lib/steerApi.ts`**
(`SteerApiClient`). It exposes:

- `matchProviders()` → `POST /v1/providers/match` — find the right doctor.
- `schedule()` → `POST /v1/referrals` — create the referral/appointment.

Configure with environment variables (see `.env.example`):

```bash
STEER_API_BASE_URL=https://api.steerhealth.io   # leave blank to use mock data
STEER_API_KEY=...
STEER_ORG_ID=...
```

When `STEER_API_BASE_URL` is **unset**, the client transparently uses the local
mock provider directory (`src/lib/mockDoctors.ts`) so the entire flow works
end-to-end with no backend. When set, it calls the live endpoints and **fails
open** to mock data if the backend is unreachable (the response's `source` field
reports which path was used). Adjust the request/response mapping in
`SteerApiClient` once the real Steer API contract is confirmed.

## API routes (Next.js, app router)

| Route | Purpose |
|-------|---------|
| `POST /api/triage` | Classify an intake; returns urgency + recommended specialty. |
| `POST /api/match` | Find matching providers for a triage result. |
| `POST /api/submit` | Re-runs triage server-side (never trusts client) and creates the referral. |

## Getting started

```bash
npm install
cp .env.example .env.local   # optional — only needed to hit a real backend
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`.

## Project structure

```
src/
  app/
    page.tsx                # 5-step wizard orchestrator
    layout.tsx, globals.css # shell + Steer branding
    api/{triage,match,submit}/route.ts
  components/
    BodyMap.tsx             # interactive front/back SVG body map
    StepIndicator.tsx
    steps/                  # one component per wizard step
  lib/
    triage.ts (+ .test.ts)  # triage rules engine
    steerApi.ts             # Steer backend integration boundary
    mockDoctors.ts          # local provider directory fallback
    bodyRegions.ts, types.ts, validation.ts
```

---

# Steer Health ClinTrials — patient activation

A beautiful, secure way to notify patients that they may be eligible for a
clinical research program and — once they prove who they are — show them the
**benefits** of joining.

Most recipients arrive from a text or email on their phone, so the whole
experience is **mobile-first** and single-column, with its own branding
(separate from FastTrackOrtho).

## The flow

| Step | Screen | What happens |
|------|--------|--------------|
| 1 | **Invitation** | A warm, on-brand welcome confirming who the invite is for and what it's about. Trust signals (HIPAA, IRB, voluntary). **No health details shown yet.** |
| 2 | **Secure verification** | Patient enters **date of birth + a 6-digit one-time passcode** (OTP). Both factors are checked **server-side** — the client never decides if verification passed. |
| 3 | **Your program (benefits)** | After verification, the program benefits are revealed: dedicated care team, early access to treatment, no-cost study care, **compensation**, privacy, and advancing science — plus commitment, eligibility, and FAQs. |
| — | **Response** | Low-pressure CTAs: *I'm interested* / *I have a question* / *Not right now*, recorded via the API. |

Everything runs against built-in **demo data with a dummy verifier**. The demo
OTP is `123456` and is surfaced on the verification screen so the flow is fully
exercisable without an SMS gateway. In production these are replaced by the
Steer identity + OTP services and the passcode is never sent to the browser.

Try it:

```bash
npm run dev
# then open:
#   http://localhost:3000/activate            → the secure activation flow
#   http://localhost:3000/activate/envelope   → preview the SMS + email envelopes
```

## The "envelope" — embeddable in SMS & email

The invitation is designed to embed directly in the two channels patients
actually use. Production-ready, copy-pasteable source lives in **`envelopes/`**:

| File | Channel | Notes |
|------|---------|-------|
| `envelopes/clintrial-invite.email.html` | Email | Self-contained table layout + inline styles (renders in Gmail/Outlook/Apple Mail). Merge fields like `{{FIRST_NAME}}`, `{{ACTIVATION_URL}}`. |
| `envelopes/clintrial-invite.sms.txt` | SMS | Single-segment copy variants with a `{{ACTIVATION_URL}}` link and `STOP` opt-out (TCPA). |

Both link to `/activate?t=<token>`. The SMS/email themselves carry **no PHI** —
all program details sit behind identity verification. `/activate/envelope`
renders both exactly as a recipient would see them.

## Security posture (demo)

- **Verification is server-side only** (`POST /api/clintrials/verify`). The
  client collects DOB + OTP and advances **only** on a `200` — a `401` reveals
  nothing about the program.
- **No PHI in the envelope.** The SMS/email reveal nothing sensitive; the link
  gates everything.
- **Adult check** and passcode-format validation live in one auditable
  choke-point (`verifyRecipient` in `src/lib/clinTrial.ts`) that a real Steer
  identity/OTP service drops into.

## API routes

| Route | Purpose |
|-------|---------|
| `POST /api/clintrials/verify` | Verify DOB + OTP against the token; returns the program payload only on success. |
| `POST /api/clintrials/interest` | Record the recipient's response (interested / question / declined). |

## ClinTrials project structure

```
envelopes/
  clintrial-invite.email.html   # embeddable HTML email
  clintrial-invite.sms.txt      # SMS copy variants
src/
  app/
    activate/
      page.tsx                  # flow orchestrator (invite → verify → benefits)
      layout.tsx                # ClinTrials shell (no ortho header)
      InviteScreen.tsx
      VerifyScreen.tsx          # DOB + OTP, posts to the verify API
      BenefitsScreen.tsx        # the reward screen
      activate.module.css       # scoped, mobile-first styling
      envelope/page.tsx         # live SMS + email preview
    api/clintrials/{verify,interest}/route.ts
  lib/
    clinTrial.ts (+ .test.ts)   # program data, recipient, dummy verifier
```

> The ortho app is unchanged; it now lives under the `(ortho)` route group so
> the ClinTrials activation gets its own clean layout while still serving `/`.
