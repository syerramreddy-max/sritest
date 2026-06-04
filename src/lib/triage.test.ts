import { describe, expect, it } from "vitest";
import { primaryCategory, runTriage } from "./triage";
import type { InjuryDetails, PainSelection } from "./types";

const baseInjury: InjuryDetails = {
  onset: "gradual",
  mechanism: "no-specific-injury",
  duration: "weeks",
  painLevel: 3,
  redFlags: [],
};

const lowBack: PainSelection[] = [{ region: "lower-back", side: "center", view: "back" }];
const knee: PainSelection[] = [{ region: "knee", side: "left", view: "front" }];

describe("primaryCategory", () => {
  it("routes spine regions to spine", () => {
    expect(primaryCategory(lowBack)).toBe("spine");
  });

  it("routes knee to lower-extremity", () => {
    expect(primaryCategory(knee)).toBe("lower-extremity");
  });

  it("prioritizes spine when categories tie", () => {
    const mixed: PainSelection[] = [
      { region: "lower-back", side: "center", view: "back" },
      { region: "knee", side: "left", view: "front" },
    ];
    expect(primaryCategory(mixed)).toBe("spine");
  });

  it("defaults to spine when nothing is selected", () => {
    expect(primaryCategory([])).toBe("spine");
  });
});

describe("runTriage red flags", () => {
  it("flags cauda-equina symptoms as emergent", () => {
    const result = runTriage(lowBack, {
      ...baseInjury,
      redFlags: ["bladder-bowel-loss", "saddle-numbness"],
    });
    expect(result.level).toBe("emergent");
    expect(result.targetWindowHours).toBeNull();
    expect(result.firedRedFlags).toContain("bladder-bowel-loss");
  });

  it("routes neuro deficits to spine surgery", () => {
    const result = runTriage(lowBack, { ...baseInjury, redFlags: ["progressive-weakness"] });
    expect(result.recommendedSpecialty).toMatch(/Spine Surgery/);
    expect(result.level).toBe("urgent");
  });

  it("treats inability to bear weight as urgent", () => {
    const result = runTriage(knee, { ...baseInjury, redFlags: ["unable-to-bear-weight"] });
    expect(result.level).toBe("urgent");
  });
});

describe("runTriage severity & onset", () => {
  it("escalates severe pain to urgent", () => {
    const result = runTriage(knee, { ...baseInjury, painLevel: 9 });
    expect(result.level).toBe("urgent");
  });

  it("classifies chronic low pain as routine", () => {
    const result = runTriage(knee, { ...baseInjury, duration: "chronic", painLevel: 2 });
    expect(result.level).toBe("routine");
  });

  it("classifies minor recent strain as self-care", () => {
    const result = runTriage(knee, {
      ...baseInjury,
      duration: "this-week",
      painLevel: 2,
      onset: "gradual",
    });
    expect(result.level).toBe("self-care");
  });

  it("escalates auto-accident pain to urgent", () => {
    const result = runTriage(knee, { ...baseInjury, mechanism: "auto-accident" });
    expect(result.level).toBe("urgent");
  });
});

describe("specialty routing by mechanism", () => {
  it("routes sports knee injuries to sports medicine", () => {
    const result = runTriage(knee, { ...baseInjury, mechanism: "sports" });
    expect(result.recommendedSpecialty).toMatch(/Sports Medicine/);
  });

  it("routes non-sports knee to adult reconstruction", () => {
    const result = runTriage(knee, { ...baseInjury, mechanism: "lifting" });
    expect(result.recommendedSpecialty).toMatch(/Adult Reconstruction/);
  });
});
