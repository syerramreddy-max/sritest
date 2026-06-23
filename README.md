# SteerProcedure

**AI-Native GI Orchestration Suite — built on the Steer Health platform.**

> Every Scope. Every Room. Every Patient. Perfectly Orchestrated.

SteerProcedure is the definitive end-to-end GI procedure scheduling and
orchestration engine, purpose-built for gastroenterology practices, hospital-based
GI units, and multi-site endoscopy centers. It replaces fragmented manual
workflows with a single AI-native system that thinks in **procedures, not
appointments** — coordinating people, rooms, scopes, anesthesia, and compliance,
and communicating with patients in real time.

This repository is a fully working **front-end prototype** (Next.js App Router +
TypeScript) with an in-memory domain engine and mock data, so the entire product
runs end-to-end with **no backend required**. The Steer/EHR/billing integration
points are modeled as a clearly bounded layer ready to be wired to live services.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run typecheck`, `npm run lint`.

---

## What's inside

### The domain engine (`src/lib`)
- **`procedures.ts`** — the Procedure Library: all 14 GI procedure types as
  first-class definitions (duration, room/scope class, anesthesia, prep protocol,
  turnover/reprocessing windows, nursing ratio, lab panel, CPT, prior-auth trigger,
  risk flags).
- **`engine.ts`** — the core logic:
  - **Multi-resource orchestration engine** (`orchestrate`): evaluates room,
    scope, anesthesia, and nursing constraints *in parallel* and either reserves
    all four atomically or surfaces exactly what is blocked (with turnover and
    reprocessing buffers, operating hours, maintenance windows, and concurrency
    limits all enforced).
  - **Pre-procedure gate system** (`initialGates`): the six readiness gates —
    Prep, Labs & Clearances, NPO, Insurance Auth, Scope & Room, Anesthesia.
  - **Steer Studio AI**: `suggestNextSlot` (next-available slot with reasoning)
    and `scoreCancellationRisk` (same-day cancellation prediction).
- **`resources.ts`** — rooms, scopes (with state machine), anesthesia providers, nurses.
- **`mockData.ts`** — seed bookings, patients, and prep protocols.
- **`store.tsx`** — a React context store that makes the whole app interactive:
  confirming a booking runs the orchestration engine, reserves a scope (flipping
  it to *In Use*), initializes gates, and triggers the comms cascade.

### The screens (`src/app`)
| Route | Screen |
|-------|--------|
| `/` | **Dashboard** — today at a glance, gate health, scope availability, Steer Studio highlights |
| `/schedule` | **Schedule Board** — multi-room × time grid, color-coded blocks, gate dots, maintenance windows |
| `/booking/new` | **New Booking** — 6-step wizard ending in a live atomic resource confirmation |
| `/booking/[id]` | **Booking Detail** — gate rail, resource assignments, comms log, prep timeline, interventions |
| `/waitlist` | **Waitlist Manager** — one-click promote with re-orchestration |
| `/scopes` | **Scope Tracker** — live status grid + enforced state machine (Clean → In Use → Dirty → Reprocessing → Clean) |
| `/rooms` `/anesthesia` `/nursing` | **Resource calendars** — utilization, concurrency, certification match |
| `/prep` | **Prep Compliance Center** — bookings ranked by readiness, one-click nurse actions |
| `/gates` | **Pre-Procedure Gates** — 7-day gate health matrix |
| `/communications` | **Patient Comms** — per-booking log + the full touchpoint timeline |
| `/risk` | **Cancellation Risk Monitor** — Steer Studio risk ranking + interventions |
| `/analytics` | **Utilization Analytics** — success metrics + trend charts |
| `/recommendations` | **AI Recommendations** — Steer Studio cards with reasoning, confidence, and feedback |
| `/procedures` | **Procedure Library** — full definitions, expand rows, *Simulate Booking* |
| `/protocols` | **Protocol Manager** — prep protocol editor + patient preview |
| `/settings` | **Integration Health** — EHR / billing / comms connection status |
| `/team` | **Team & Roles** — RBAC role matrix |

### Design language (`src/app/globals.css`)
Strictly follows the Steer Health visual identity: navy sidebar, teal CTAs, the
full status color system (green/amber/red/purple), Inter + JetBrains Mono,
8px cards, three-state gate traffic lights, AI suggestion cards with the purple
sparkle badge, zebra-striped tables, toasts, modals with spelled-out destructive
confirmations, skeletons, and click-to-reveal PHI masking.

---

## Wiring to live services

Everything backend-shaped lives behind the domain layer. To go live:

1. Replace the seed data in `src/lib/mockData.ts` and `resources.ts` with reads
   from your EHR (Epic / Cerner / athenahealth / Meditech / eCW via FHIR R4 / REST).
2. Swap the in-memory mutations in `src/lib/store.tsx` for API calls (the action
   signatures — `createBooking`, `confirmBooking`, `setScopeStatus`, etc. — are
   the integration contract).
3. Point the gate evaluators in `engine.ts` at real lab/auth/comms sources.

The orchestration math, gate logic, and AI scoring are pure functions in
`engine.ts` and stay unchanged.

---

*SteerProcedure is a Steer Health product — measurable outcomes, agentic
intelligence, and zero tolerance for preventable operational failure.*
