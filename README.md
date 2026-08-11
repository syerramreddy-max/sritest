# SteerNotes V2.0

**Active Clinical Intelligence Platform — front-end MVP, by Steer Health.**

SteerNotes is transitioning from a passive AI scribe into a **proactive clinical
workflow engine**. This repository is the front-end MVP: a responsive
"Command Center" that turns an AI-generated encounter note into staged, reviewable
clinical action — orders, billing, and decision support — all in one split screen.

> ⚠️ **Safety posture (FDA SaMD).** SteerNotes only ever **stages orders as
> unsigned DRAFTS**. There is no "sign" or "activate" action anywhere in the
> product. A licensed clinician reviews and signs every order downstream in the
> EHR. Every order-related UI element, toast, and payload states the `DRAFT`
> status explicitly.

---

## What it does

- **Context-Aware documentation.** A care-setting selector (ER, Urgent Care,
  Inpatient, Specialty) drives dynamic note tabs — e.g. Inpatient surfaces
  _Admission H&P → Daily Progress → Discharge_.
- **CPOE staging.** Extracted medications, labs, and referrals presented as a
  checkbox list with a single **"Stage in EHR (Draft)"** action.
- **Deterministic Level 2 billing.** A transparent, auditable 2-of-3 MDM rule
  computes the E&M level and maps it to the CPT code for the active setting,
  alongside ICD-10-CM codes, CPTs, and CDI nudges.
- **Clinical Decision Support.** Care-gap alert cards (e.g. overdue USPSTF
  colorectal screening) with 1-click "Stage Order" (Draft) resolution.
- **Cross-linking.** Hovering an ICD-10 code or CDI nudge highlights the exact
  span of the note that justifies it, and vice-versa.

## Command Center layout

| Region | Content |
| --- | --- |
| **Top header** | Patient banner (Jane Doe, 65yo F, MRN 89012-XYZ) + care-setting selector + live MDM risk. |
| **Left pane (~60%)** | AI clinical note in a clean reading surface with context-aware tabs and interactive highlights. |
| **Right pane (~40%)** | Action Center accordion: Pending Orders (CPOE), Level 2 Biller, CDS Alerts. |

## Tech stack

- **Next.js 14** (App Router) · **React 18** · **TypeScript** (strict mode)
- **Tailwind CSS** + **shadcn/ui** primitives (Radix UI under the hood)
- **lucide-react** for clinical iconography
- **Zustand** for the shared encounter state across the split screen
- **sonner** for DRAFT-status toast notifications

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

No environment variables are required — the app runs against the built-in mock
encounter in `src/lib/mockData.ts`. See `.env.example` for optional backend
wiring placeholders.

```bash
npm run build       # production build
npm run typecheck   # tsc --noEmit (strict)
npm run lint        # next lint
```

## Project structure

```
src/
  app/
    layout.tsx              # Root layout, Toaster + TooltipProvider
    page.tsx                # Command Center split-screen composition
    globals.css             # Tailwind + shadcn theme tokens + clinical palette
  components/
    PatientHeader.tsx       # Top banner + care-setting selector
    ClinicalNotePane.tsx    # Left pane: context-aware note tabs
    HighlightedNote.tsx     # Interactive, cross-linked note highlights
    ActionCenter.tsx        # Right pane accordion shell
    action-center/
      PendingOrders.tsx     # CPOE checkbox list + Stage in EHR (Draft)
      Level2Biller.tsx      # E&M code, ICD-10, CPT, CDI nudges
      CdsAlerts.tsx         # Care-gap cards with 1-click Stage (Draft)
      OrderStatusBadge.tsx  # DRAFT / Staged·Draft status pill
    ui/                     # shadcn/ui primitives
  lib/
    types.ts                # Domain interfaces (Encounter, CPOE, billing, CDS)
    mockData.ts             # Seed encounter payload + setting metadata
    billing.ts              # Deterministic 2-of-3 MDM E&M derivation
    utils.ts                # cn() classname helper
  store/
    encounterStore.ts       # Zustand encounter state + staging actions
```

## Deterministic billing

`src/lib/billing.ts` implements the 2021 AMA MDM guideline: the overall E&M level
is the level met by **at least two of three** complexity drivers (Problems, Data,
Risk). The derived level maps to a setting-specific CPT family (ED, outpatient,
initial hospital care), and the UI always shows the plain-language rationale so
the result is auditable rather than a black box.
