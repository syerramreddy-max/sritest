import { describe, expect, it } from "vitest";
import { DEMO_OTP, isAdult, verifyRecipient } from "./clinTrial";

describe("isAdult", () => {
  const asOf = new Date("2026-07-21");

  it("accepts someone comfortably over 18", () => {
    expect(isAdult("1990-01-01", asOf)).toBe(true);
  });

  it("accepts someone who is exactly 18 today", () => {
    expect(isAdult("2008-07-21", asOf)).toBe(true);
  });

  it("rejects someone who turns 18 tomorrow", () => {
    expect(isAdult("2008-07-22", asOf)).toBe(false);
  });

  it("rejects an implausible age", () => {
    expect(isAdult("1850-01-01", asOf)).toBe(false);
  });

  it("rejects an unparseable date", () => {
    expect(isAdult("not-a-date", asOf)).toBe(false);
  });
});

describe("verifyRecipient", () => {
  const dob = "1985-03-14";

  it("verifies an adult with the correct passcode", () => {
    const r = verifyRecipient({ token: "demo", dateOfBirth: dob, otp: DEMO_OTP });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.program.id).toBeTruthy();
      expect(r.recipient.firstName).toBeTruthy();
    }
  });

  it("rejects a wrong passcode", () => {
    const r = verifyRecipient({ token: "demo", dateOfBirth: dob, otp: "000000" });
    expect(r.ok).toBe(false);
  });

  it("rejects a non-numeric / short passcode", () => {
    const r = verifyRecipient({ token: "demo", dateOfBirth: dob, otp: "12ab" });
    expect(r.ok).toBe(false);
  });

  it("rejects a missing date of birth", () => {
    const r = verifyRecipient({ token: "demo", dateOfBirth: "", otp: DEMO_OTP });
    expect(r.ok).toBe(false);
  });

  it("rejects a minor even with the right passcode", () => {
    const r = verifyRecipient({ token: "demo", dateOfBirth: "2020-01-01", otp: DEMO_OTP });
    expect(r.ok).toBe(false);
  });
});
