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
