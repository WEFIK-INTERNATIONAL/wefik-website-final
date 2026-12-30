import { describe, it, expect } from "vitest";
import {
  validatePassword,
  generateTempPassword,
  lockoutSeconds,
  LOCKOUT_RULES,
  normalizeEmail,
  isValidEmail,
} from "@/lib/auth/password";
import { parseApp } from "@/lib/portal/apps";

describe("password rules", () => {
  it("rejects short, common, repeated and email-based passwords", () => {
    expect(validatePassword("short")).toMatch(/at least 10/);
    expect(validatePassword("password123")).toMatch(/too easy/);
    expect(validatePassword("aaaaaaaaaaaa")).toMatch(/too easy/);
    expect(validatePassword("ravi-loves-tea", "ravi@wefik.in")).toMatch(
      /email name/
    );
    expect(validatePassword("x".repeat(73))).toMatch(/at most 72/);
  });

  it("accepts a reasonable passphrase", () => {
    expect(validatePassword("green tea at noon", "ravi@wefik.in")).toBeNull();
  });
});

describe("temporary passwords", () => {
  it("are 16 unambiguous characters in groups of four and differ each time", () => {
    const a = generateTempPassword();
    const b = generateTempPassword();
    expect(a).toMatch(/^[a-zA-Z2-9]{4}(-[a-zA-Z2-9]{4}){3}$/);
    expect(a).not.toMatch(/[01lIoO]/);
    expect(a).not.toBe(b);
    expect(validatePassword(a)).toBeNull();
  });
});

describe("sign-in lockout", () => {
  const now = Date.parse("2026-12-28T10:00:00Z");
  const min = 60 * 1000;

  it("allows four failures, locks on the fifth for the rest of the window", () => {
    const four = [1, 2, 3, 4].map((m) => now - m * min);
    expect(lockoutSeconds(four, LOCKOUT_RULES.account, now)).toBe(0);
    const five = [...four, now - 5 * min];
    // The oldest counted failure was 5 minutes ago: 10 minutes left.
    expect(lockoutSeconds(five, LOCKOUT_RULES.account, now)).toBe(600);
  });

  it("ignores failures older than the window", () => {
    const old = [16, 17, 18, 19, 20].map((m) => now - m * min);
    expect(lockoutSeconds(old, LOCKOUT_RULES.account, now)).toBe(0);
  });

  it("forgives failures before the last successful sign-in", () => {
    const fails = [6, 7, 8, 9, 10].map((m) => now - m * min);
    expect(
      lockoutSeconds(fails, LOCKOUT_RULES.account, now, now - 5 * min)
    ).toBe(0);
  });

  it("locks for the day after many slow failures", () => {
    const slow = Array.from({ length: 15 }, (_, i) => now - (i + 1) * 60 * min);
    expect(lockoutSeconds(slow, LOCKOUT_RULES.account, now)).toBe(0);
    expect(
      lockoutSeconds(slow, LOCKOUT_RULES.accountDaily, now)
    ).toBeGreaterThan(0);
  });
});

describe("email helpers", () => {
  it("normalises and validates", () => {
    expect(normalizeEmail("  Ravi@WEFIK.in ")).toBe("ravi@wefik.in");
    expect(isValidEmail("ravi@wefik.in")).toBe(true);
    expect(isValidEmail("ravi@")).toBe(false);
    expect(isValidEmail(42)).toBe(false);
  });
});

describe("launcher app validation", () => {
  it("accepts an https app", () => {
    const { app, error } = parseApp({
      name: " WEFIK HRMS ",
      url: "https://hrms.example.com/login",
      allowedRoles: ["hr", "hr"],
    });
    expect(error).toBeUndefined();
    expect(app).toMatchObject({
      name: "WEFIK HRMS",
      allowed_roles: ["hr"],
      description: null,
    });
  });

  it("rejects javascript:, http and unknown roles", () => {
    expect(
      parseApp({ name: "x", url: "javascript:alert(1)" }).error
    ).toBeTruthy();
    expect(
      parseApp({ name: "x", url: "http://example.com" }).error
    ).toBeTruthy();
    expect(
      parseApp({ name: "x", url: "https://e.com", allowedRoles: ["owner"] })
        .error
    ).toBe("Unknown role.");
    expect(parseApp({ name: "", url: "https://e.com" }).error).toBeTruthy();
  });
});
