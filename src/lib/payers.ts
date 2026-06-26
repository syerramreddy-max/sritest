// Steer Health Payer Network — supported payer directory.
//
// This is the data source behind the public, searchable /network page. It mirrors
// the shape of a real clearinghouse payer directory: each payer has a stable payer
// ID, the set of electronic transactions Steer supports for it, the line of
// business, and where it operates. Add or update entries here — the page renders
// straight from this list, so it stays SEO-indexable with no extra wiring.

/** Electronic transactions Steer can exchange with a payer. */
export type CoverageType =
  | "Eligibility"
  | "Claims"
  | "Claim Status"
  | "Remittance"
  | "Prior Authorization";

/** All coverage types in display order, with the X12 transaction they map to. */
export const COVERAGE_TYPES: { id: CoverageType; x12: string; blurb: string }[] = [
  { id: "Eligibility", x12: "270/271", blurb: "Real-time benefits & eligibility checks" },
  { id: "Claims", x12: "837", blurb: "Professional, institutional & dental claim submission" },
  { id: "Claim Status", x12: "276/277", blurb: "Automated claim status inquiries" },
  { id: "Remittance", x12: "835", blurb: "Electronic remittance advice (ERA)" },
  { id: "Prior Authorization", x12: "278", blurb: "Prior authorization requests & inquiries" },
];

export type LineOfBusiness = "Medical" | "Dental" | "Vision" | "Medicare" | "Medicaid";

export interface Payer {
  /** Stable clearinghouse payer ID used on claims and eligibility requests. */
  id: string;
  name: string;
  /** Other names this payer is known by, to make search forgiving. */
  aka?: string[];
  line: LineOfBusiness;
  coverage: CoverageType[];
  /** Two-letter state codes the payer operates in, or "National". */
  states: string[];
}

const ALL: CoverageType[] = [
  "Eligibility",
  "Claims",
  "Claim Status",
  "Remittance",
  "Prior Authorization",
];

/**
 * Curated directory of major U.S. payers. Payer IDs reflect commonly used
 * clearinghouse IDs; confirm against each payer's current companion guide before
 * production submission.
 */
export const PAYERS: Payer[] = [
  { id: "60054", name: "Aetna", aka: ["Aetna Health", "Aetna Better Health"], line: "Medical", coverage: ALL, states: ["National"] },
  { id: "87726", name: "UnitedHealthcare", aka: ["UHC", "United Healthcare", "UMR"], line: "Medical", coverage: ALL, states: ["National"] },
  { id: "62308", name: "Cigna", aka: ["Cigna Healthcare", "Cigna HealthSpring"], line: "Medical", coverage: ALL, states: ["National"] },
  { id: "61101", name: "Humana", aka: ["Humana Inc"], line: "Medical", coverage: ALL, states: ["National"] },
  { id: "39026", name: "UMR", aka: ["UnitedHealthcare UMR"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "06105", name: "Optum", aka: ["Optum Health", "OptumCare"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "47198", name: "Anthem Blue Cross", aka: ["Anthem", "BCBS Anthem"], line: "Medical", coverage: ALL, states: ["CA", "CO", "CT", "GA", "IN", "KY", "ME", "MO", "NV", "NH", "NY", "OH", "VA", "WI"] },
  { id: "00060", name: "Blue Cross Blue Shield of Alabama", aka: ["BCBS AL"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["AL"] },
  { id: "84980", name: "Blue Cross Blue Shield of Texas", aka: ["BCBS TX", "BCBSTX"], line: "Medical", coverage: ALL, states: ["TX"] },
  { id: "00621", name: "Blue Cross Blue Shield of Illinois", aka: ["BCBS IL", "BCBSIL"], line: "Medical", coverage: ALL, states: ["IL"] },
  { id: "00590", name: "Blue Cross Blue Shield of Florida", aka: ["Florida Blue", "BCBS FL"], line: "Medical", coverage: ALL, states: ["FL"] },
  { id: "00040", name: "Blue Shield of California", aka: ["BSC", "Blue Shield CA"], line: "Medical", coverage: ALL, states: ["CA"] },
  { id: "BCBSM", name: "Blue Cross Blue Shield of Michigan", aka: ["BCBS MI"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MI"] },
  { id: "SB890", name: "Horizon Blue Cross Blue Shield of New Jersey", aka: ["Horizon BCBS", "BCBS NJ"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["NJ"] },
  { id: "54771", name: "Highmark Blue Cross Blue Shield", aka: ["Highmark", "BCBS PA"], line: "Medical", coverage: ALL, states: ["PA", "DE", "WV", "NY"] },
  { id: "47171", name: "Kaiser Permanente", aka: ["Kaiser", "KP"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["CA", "CO", "GA", "HI", "MD", "OR", "VA", "WA", "DC"] },
  { id: "38334", name: "Medica", aka: ["Medica Health Plans"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MN", "ND", "SD", "WI", "IA", "NE"] },
  { id: "ABMOL", name: "Molina Healthcare", aka: ["Molina"], line: "Medicaid", coverage: ALL, states: ["CA", "FL", "IL", "MI", "NM", "NY", "OH", "SC", "TX", "UT", "WA", "WI"] },
  { id: "68069", name: "Centene", aka: ["Centene Corporation"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "38692", name: "Ambetter", aka: ["Ambetter from Centene"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "14163", name: "WellCare", aka: ["WellCare Health Plans"], line: "Medicare", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "OSCAR", name: "Oscar Health", aka: ["Oscar"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["AZ", "CA", "CO", "FL", "GA", "NY", "TN", "TX"] },
  { id: "HNET", name: "Health Net", aka: ["HealthNet"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["CA", "AZ", "OR", "WA"] },
  { id: "WELM1", name: "Wellmark Blue Cross Blue Shield", aka: ["Wellmark", "BCBS IA"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["IA", "SD"] },
  { id: "CB401", name: "Carefirst Blue Cross Blue Shield", aka: ["CareFirst", "BCBS MD"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MD", "VA", "DC"] },
  { id: "00922", name: "Premera Blue Cross", aka: ["Premera", "BCBS WA"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["WA", "AK"] },
  { id: "REGENCE", name: "Regence Blue Cross Blue Shield", aka: ["Regence", "BCBS OR"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["OR", "WA", "ID", "UT"] },
  { id: "EMBLEM", name: "EmblemHealth", aka: ["GHI", "HIP"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["NY"] },
  { id: "FIDELIS", name: "Fidelis Care", aka: ["Fidelis"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["NY"] },
  { id: "13162", name: "Tricare East", aka: ["Tricare", "Humana Military"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "99726", name: "Tricare West", aka: ["Tricare", "Health Net Federal Services"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "MCARE", name: "Medicare", aka: ["CMS Medicare", "Medicare Part B", "Original Medicare"], line: "Medicare", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "RR123", name: "Railroad Medicare", aka: ["Palmetto GBA Railroad Medicare"], line: "Medicare", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "MCAID-CA", name: "Medi-Cal", aka: ["California Medicaid", "Medicaid CA"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["CA"] },
  { id: "MCAID-TX", name: "Texas Medicaid", aka: ["TMHP", "Medicaid TX"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["TX"] },
  { id: "MCAID-NY", name: "New York Medicaid", aka: ["eMedNY", "Medicaid NY"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["NY"] },
  { id: "MCAID-FL", name: "Florida Medicaid", aka: ["Medicaid FL"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["FL"] },
  { id: "37602", name: "GEHA", aka: ["Government Employees Health Association"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "75261", name: "Bright HealthCare", aka: ["Bright Health"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["AZ", "CO", "FL", "NC", "TN", "TX"] },
  { id: "DEVOTED", name: "Devoted Health", aka: ["Devoted"], line: "Medicare", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["AZ", "FL", "OH", "TX"] },
  { id: "CLOVER", name: "Clover Health", aka: ["Clover"], line: "Medicare", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["GA", "NJ", "PA", "SC", "TN", "TX"] },
  { id: "ALIGN", name: "Alignment Health Plan", aka: ["Alignment Healthcare"], line: "Medicare", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["CA", "NV", "NC", "AZ"] },
  { id: "27357", name: "Health First Health Plans", aka: ["Health First"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["FL"] },
  { id: "95567", name: "PacificSource Health Plans", aka: ["PacificSource"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["OR", "ID", "MT", "WA"] },
  { id: "10629", name: "Sentara Health Plans", aka: ["Optima Health", "Sentara"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["VA"] },
  { id: "SCAN", name: "SCAN Health Plan", aka: ["SCAN"], line: "Medicare", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["CA", "AZ", "NV", "TX"] },
  { id: "BANNER", name: "Banner Health Plans", aka: ["Banner Aetna", "Banner University"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["AZ"] },
  { id: "PRESBY", name: "Presbyterian Health Plan", aka: ["Presbyterian"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["NM"] },
  { id: "SELECTHEALTH", name: "SelectHealth", aka: ["Select Health"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["UT", "ID", "NV", "CO"] },
  { id: "84146", name: "UCare", aka: ["UCare Minnesota"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MN", "WI"] },
  { id: "HEALTHPARTNERS", name: "HealthPartners", aka: ["Health Partners"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MN", "WI"] },
  { id: "PHC", name: "Priority Health", aka: ["Priority"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MI"] },
  { id: "GEISINGER", name: "Geisinger Health Plan", aka: ["Geisinger"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["PA"] },
  { id: "INDEPENDENCE", name: "Independence Blue Cross", aka: ["IBX", "BCBS Philadelphia"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["PA", "NJ"] },
  { id: "TUFTS", name: "Tufts Health Plan", aka: ["Tufts", "Point32Health"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MA", "RI", "NH"] },
  { id: "HARVARD", name: "Harvard Pilgrim Health Care", aka: ["Harvard Pilgrim", "Point32Health"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MA", "ME", "NH", "CT"] },
  { id: "BMC", name: "WellSense Health Plan", aka: ["BMC HealthNet", "Boston Medical Center"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MA", "NH"] },
  { id: "60550", name: "AmeriHealth Caritas", aka: ["AmeriHealth"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["PA", "NJ", "DE", "LA", "SC", "DC", "FL"] },
  { id: "CARESOURCE", name: "CareSource", aka: ["Care Source"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["OH", "IN", "GA", "KY", "WV"] },
  { id: "BUCKEYE", name: "Buckeye Health Plan", aka: ["Buckeye"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["OH"] },
  { id: "PARAMOUNT", name: "Paramount Health Care", aka: ["Paramount"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["OH", "MI", "IN"] },
  { id: "AVMED", name: "AvMed", aka: ["AvMed Health Plans"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["FL"] },
  { id: "23228", name: "Community Health Choice", aka: ["Community Health"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["TX"] },
  { id: "SUPERIOR", name: "Superior HealthPlan", aka: ["Superior Health"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["TX"] },
  { id: "DELTADENTAL", name: "Delta Dental", aka: ["Delta"], line: "Dental", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "METLIFE-D", name: "MetLife Dental", aka: ["MetLife"], line: "Dental", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "GUARDIAN-D", name: "Guardian Dental", aka: ["Guardian Life"], line: "Dental", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "CIGNA-D", name: "Cigna Dental", aka: ["Cigna DPPO"], line: "Dental", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "UCCI", name: "United Concordia Dental", aka: ["United Concordia"], line: "Dental", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "DENTAQUEST", name: "DentaQuest", aka: ["Denta Quest"], line: "Dental", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["National"] },
  { id: "VSP", name: "Vision Service Plan", aka: ["VSP Vision"], line: "Vision", coverage: ["Eligibility", "Claims"], states: ["National"] },
  { id: "EYEMED", name: "EyeMed Vision Care", aka: ["EyeMed"], line: "Vision", coverage: ["Eligibility", "Claims"], states: ["National"] },
  { id: "DAVIS", name: "Davis Vision", aka: ["Davis"], line: "Vision", coverage: ["Eligibility", "Claims"], states: ["National"] },
  { id: "37308", name: "Meritain Health", aka: ["Meritain", "Aetna Meritain"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "75240", name: "Allied Benefit Systems", aka: ["Allied Benefit"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["National"] },
  { id: "GILSBAR", name: "Gilsbar", aka: ["Gilsbar LLC"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["National"] },
  { id: "LUMINARE", name: "Luminare Health", aka: ["Trustmark", "Health Care Service Corporation"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["National"] },
  { id: "PHCS", name: "PHCS / MultiPlan", aka: ["MultiPlan", "PHCS Network"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["National"] },
  { id: "FRIDAY", name: "Friday Health Plans", aka: ["Friday"], line: "Medical", coverage: ["Eligibility", "Claims"], states: ["CO", "GA", "NC", "NM", "NV", "OK", "TX"] },
  { id: "BIND", name: "Surest", aka: ["Bind", "UnitedHealthcare Surest"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "ZELIS", name: "Zelis Healthcare", aka: ["Zelis"], line: "Medical", coverage: ["Claims", "Remittance"], states: ["National"] },
  { id: "GOLDENRULE", name: "Golden Rule Insurance", aka: ["Golden Rule", "UnitedHealthOne"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["National"] },
  { id: "MERIDIAN", name: "Meridian Health Plan", aka: ["Meridian"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["IL", "MI"] },
  { id: "AMERIGROUP", name: "Amerigroup", aka: ["Amerigroup Community Care", "Wellpoint"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["GA", "MD", "NJ", "NM", "TN", "TX", "WA"] },
  { id: "PEACHSTATE", name: "Peach State Health Plan", aka: ["Peach State"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["GA"] },
  { id: "IEHP", name: "Inland Empire Health Plan", aka: ["IEHP"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["CA"] },
  { id: "LACARE", name: "L.A. Care Health Plan", aka: ["LA Care"], line: "Medicaid", coverage: ["Eligibility", "Claims", "Claim Status"], states: ["CA"] },
  { id: "HEALTHNETCA", name: "CalViva Health", aka: ["CalViva"], line: "Medicaid", coverage: ["Eligibility", "Claims"], states: ["CA"] },
  { id: "HENNEPIN", name: "Hennepin Health", aka: ["Hennepin"], line: "Medicaid", coverage: ["Eligibility", "Claims"], states: ["MN"] },
  { id: "BCBSNC", name: "Blue Cross Blue Shield of North Carolina", aka: ["BCBS NC", "Blue Cross NC"], line: "Medical", coverage: ALL, states: ["NC"] },
  { id: "BCBSTN", name: "BlueCross BlueShield of Tennessee", aka: ["BCBS TN"], line: "Medical", coverage: ALL, states: ["TN"] },
  { id: "BCBSAZ", name: "Blue Cross Blue Shield of Arizona", aka: ["BCBS AZ", "AZ Blue"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["AZ"] },
  { id: "BCBSMA", name: "Blue Cross Blue Shield of Massachusetts", aka: ["BCBS MA"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MA"] },
  { id: "BCBSMN", name: "Blue Cross Blue Shield of Minnesota", aka: ["BCBS MN"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["MN"] },
  { id: "BCBSSC", name: "BlueCross BlueShield of South Carolina", aka: ["BCBS SC"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["SC"] },
  { id: "BCBSLA", name: "Blue Cross Blue Shield of Louisiana", aka: ["BCBS LA"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["LA"] },
  { id: "BCBSKS", name: "Blue Cross Blue Shield of Kansas", aka: ["BCBS KS"], line: "Medical", coverage: ["Eligibility", "Claims", "Claim Status", "Remittance"], states: ["KS"] },
];

/** Total transactions supported across the directory — handy for the hero stat. */
export function totalConnections(payers: Payer[] = PAYERS): number {
  return payers.reduce((sum, p) => sum + p.coverage.length, 0);
}

/** Distinct operating states across the directory (excludes the "National" tag). */
export function operatingStates(payers: Payer[] = PAYERS): string[] {
  const set = new Set<string>();
  for (const p of payers) for (const s of p.states) if (s !== "National") set.add(s);
  return Array.from(set).sort();
}
