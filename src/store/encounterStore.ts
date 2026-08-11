import { create } from "zustand";
import {
  mockEncounter,
  mockPatient,
  SETTING_NOTE_TABS,
} from "@/lib/mockData";
import type {
  CareGap,
  CareSetting,
  Encounter,
  OrderKind,
  PatientInfo,
  Referral,
} from "@/lib/types";

/** All CPOE order ids currently sitting in the encounter, flattened. */
function allOrderIds(encounter: Encounter): string[] {
  const { medications, labs, referrals } = encounter.cpoe_staging;
  return [
    ...medications.map((m) => m.id),
    ...labs.map((l) => l.id),
    ...referrals.map((r) => r.id),
  ];
}

interface EncounterState {
  encounter: Encounter;
  patient: PatientInfo;
  setting: CareSetting;
  activeNoteTab: string;
  /** id -> whether the order is checked for staging. Extracted orders default on. */
  orderSelection: Record<string, boolean>;
  /** Highlight currently focused, to cross-link the note pane and the biller. */
  activeHighlightId: string | null;

  // --- actions ---
  setSetting: (setting: CareSetting) => void;
  setActiveNoteTab: (tab: string) => void;
  toggleOrderSelection: (id: string) => void;
  setActiveHighlight: (id: string | null) => void;
  /** Stage a set of orders (draft -> staged). Returns the staged order names. */
  stageOrders: (ids: string[]) => string[];
  /** Stage every currently-selected, not-yet-staged order. */
  stageSelected: () => string[];
  /**
   * One-click care-gap resolution: creates a new DRAFT referral, stages it, and
   * marks the gap satisfied. Returns the created referral.
   */
  stageCareGapOrder: (gap: CareGap) => Referral;
}

function initialSelection(encounter: Encounter): Record<string, boolean> {
  return Object.fromEntries(allOrderIds(encounter).map((id) => [id, true]));
}

export const useEncounterStore = create<EncounterState>((set, get) => ({
  encounter: mockEncounter,
  patient: mockPatient,
  setting: mockEncounter.setting,
  activeNoteTab: SETTING_NOTE_TABS[mockEncounter.setting][0],
  orderSelection: initialSelection(mockEncounter),
  activeHighlightId: null,

  setSetting: (setting) =>
    set(() => ({
      setting,
      // Reset the active note tab to the first tab valid for the new setting.
      activeNoteTab: SETTING_NOTE_TABS[setting][0],
    })),

  setActiveNoteTab: (tab) => set(() => ({ activeNoteTab: tab })),

  toggleOrderSelection: (id) =>
    set((state) => ({
      orderSelection: {
        ...state.orderSelection,
        [id]: !state.orderSelection[id],
      },
    })),

  setActiveHighlight: (id) => set(() => ({ activeHighlightId: id })),

  stageOrders: (ids) => {
    const idSet = new Set(ids);
    const names: string[] = [];
    const { encounter } = get();

    const medications = encounter.cpoe_staging.medications.map((m) => {
      if (idSet.has(m.id) && m.status !== "staged") {
        names.push(m.name);
        return { ...m, status: "staged" as const };
      }
      return m;
    });
    const labs = encounter.cpoe_staging.labs.map((l) => {
      if (idSet.has(l.id) && l.status !== "staged") {
        names.push(l.name);
        return { ...l, status: "staged" as const };
      }
      return l;
    });
    const referrals = encounter.cpoe_staging.referrals.map((r) => {
      if (idSet.has(r.id) && r.status !== "staged") {
        names.push(r.name);
        return { ...r, status: "staged" as const };
      }
      return r;
    });

    set({
      encounter: {
        ...encounter,
        cpoe_staging: { medications, labs, referrals },
      },
    });
    return names;
  },

  stageSelected: () => {
    const { encounter, orderSelection, stageOrders } = get();
    const ids = allOrderIds(encounter).filter((id) => orderSelection[id]);
    return stageOrders(ids);
  },

  stageCareGapOrder: (gap) => {
    const { encounter } = get();
    const referral: Referral = {
      id: `cg-ref-${gap.id}`,
      name: gap.action_available.replace(/^Stage\s+/i, ""),
      reason: `${gap.type} care gap: ${gap.measure} (${gap.status})`,
      status: "staged",
    };

    const referrals = [
      ...encounter.cpoe_staging.referrals.filter((r) => r.id !== referral.id),
      referral,
    ];
    const care_gaps = encounter.care_gaps.map((g) =>
      g.id === gap.id ? { ...g, status: "satisfied" as const } : g,
    );

    set((state) => ({
      encounter: {
        ...encounter,
        cpoe_staging: { ...encounter.cpoe_staging, referrals },
        care_gaps,
      },
      orderSelection: { ...state.orderSelection, [referral.id]: true },
    }));
    return referral;
  },
}));

/** Convenience selector: which order kind an id belongs to (for labels/icons). */
export function orderKindOf(encounter: Encounter, id: string): OrderKind | null {
  if (encounter.cpoe_staging.medications.some((m) => m.id === id)) return "medication";
  if (encounter.cpoe_staging.labs.some((l) => l.id === id)) return "lab";
  if (encounter.cpoe_staging.referrals.some((r) => r.id === id)) return "referral";
  return null;
}
