import type { CareCategory, Provider } from "./types";

/**
 * Local provider directory used when no Steer backend is configured. Lets the
 * full triage → match → schedule flow run end-to-end in development and demos.
 */
export const MOCK_PROVIDERS: Provider[] = [
  {
    id: "prov-spine-001",
    name: "Dr. Alicia Reyes",
    credentials: "MD",
    specialty: "Spine Surgery / Neurosurgery",
    subSpecialties: ["Minimally invasive spine", "Cervical & lumbar decompression"],
    category: "spine",
    clinicName: "Steer Spine Institute",
    city: "Austin",
    state: "TX",
    zipCode: "78701",
    acceptingNewPatients: true,
  },
  {
    id: "prov-spine-002",
    name: "Dr. Marcus Hill",
    credentials: "DO",
    specialty: "Spine (Physiatry & Non-operative)",
    subSpecialties: ["Interventional pain", "Non-operative spine care"],
    category: "spine",
    clinicName: "Steer Orthopedics — North",
    city: "Round Rock",
    state: "TX",
    zipCode: "78664",
    acceptingNewPatients: true,
  },
  {
    id: "prov-upper-001",
    name: "Dr. Priya Nair",
    credentials: "MD",
    specialty: "Hand & Upper Extremity",
    subSpecialties: ["Wrist & hand", "Elbow", "Microsurgery"],
    category: "upper-extremity",
    clinicName: "Steer Hand & Upper Limb Center",
    city: "Austin",
    state: "TX",
    zipCode: "78745",
    acceptingNewPatients: true,
  },
  {
    id: "prov-upper-002",
    name: "Dr. James Okafor",
    credentials: "MD",
    specialty: "Sports Medicine — Shoulder & Elbow",
    subSpecialties: ["Rotator cuff", "Shoulder instability", "Sports injuries"],
    category: "upper-extremity",
    clinicName: "Steer Sports Medicine",
    city: "Cedar Park",
    state: "TX",
    zipCode: "78613",
    acceptingNewPatients: true,
  },
  {
    id: "prov-lower-001",
    name: "Dr. Hannah Bergstrom",
    credentials: "MD",
    specialty: "Adult Reconstruction (Hip & Knee)",
    subSpecialties: ["Joint replacement", "Hip & knee arthritis"],
    category: "lower-extremity",
    clinicName: "Steer Joint Replacement Center",
    city: "Austin",
    state: "TX",
    zipCode: "78723",
    acceptingNewPatients: true,
  },
  {
    id: "prov-lower-002",
    name: "Dr. Tom Whitaker",
    credentials: "MD",
    specialty: "Sports Medicine — Hip & Knee",
    subSpecialties: ["ACL reconstruction", "Cartilage repair", "Sports injuries"],
    category: "lower-extremity",
    clinicName: "Steer Sports Medicine",
    city: "Cedar Park",
    state: "TX",
    zipCode: "78613",
    acceptingNewPatients: true,
  },
  {
    id: "prov-foot-001",
    name: "Dr. Sofia Mendes",
    credentials: "DPM",
    specialty: "Foot & Ankle",
    subSpecialties: ["Ankle reconstruction", "Sports foot injuries", "Fracture care"],
    category: "foot-ankle",
    clinicName: "Steer Foot & Ankle Clinic",
    city: "Austin",
    state: "TX",
    zipCode: "78704",
    acceptingNewPatients: true,
  },
];

/** Deterministic pseudo-distance so demo results look realistic and stable. */
function pseudoDistance(providerZip: string, patientZip: string): number {
  const a = parseInt(providerZip.slice(-3), 10) || 0;
  const b = parseInt(patientZip.slice(-3), 10) || 0;
  return Math.round((Math.abs(a - b) % 40) * 10) / 10 + 1.2;
}

/** Next-availability offset (hours) seeded per provider so demos are stable. */
function pseudoAvailability(providerId: string, maxHours: number | null): string {
  const seed = providerId.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cap = maxHours ?? 24 * 14;
  const hours = (seed % Math.max(1, Math.floor(cap)));
  return new Date(Date.now() + hours * 3600_000).toISOString();
}

/**
 * Filter + rank the mock directory the same way the real backend is expected
 * to: by care category and specialty, then by acceptance, distance and
 * availability.
 */
export function matchMockProviders(opts: {
  category: CareCategory;
  specialty: string;
  zipCode: string;
  targetWindowHours: number | null;
  limit?: number;
}): Provider[] {
  const { category, specialty, zipCode, targetWindowHours, limit = 3 } = opts;

  const enriched = MOCK_PROVIDERS.filter((p) => p.category === category).map((p) => ({
    ...p,
    distanceMiles: pseudoDistance(p.zipCode, zipCode),
    nextAvailable: pseudoAvailability(p.id, targetWindowHours),
  }));

  enriched.sort((a, b) => {
    // Exact specialty match first.
    const aExact = a.specialty === specialty ? 0 : 1;
    const bExact = b.specialty === specialty ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    if (a.acceptingNewPatients !== b.acceptingNewPatients) return a.acceptingNewPatients ? -1 : 1;
    return (a.distanceMiles ?? 0) - (b.distanceMiles ?? 0);
  });

  return enriched.slice(0, limit);
}
