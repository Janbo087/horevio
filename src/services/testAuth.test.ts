import { describe, expect, it } from "vitest";
import { TEST_PROFILES, TEST_SESSION_KEY, clearProfileData, endSession, hasProfileData, profileDataKey, profileForEmail, readSession, startSession, updateSessionPlan, validateTestLogin } from "./testAuth";
import { canAddDish, canEnableOutlet, planLimits } from "../lib/plans";
import { testOcrInvoice } from "../lib/testOcr";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m }; };

describe("interna testna prijava", () => {
  it("ima dva profila s izmišljenim podacima i .local adresama", () => {
    expect(TEST_PROFILES.map((p) => [p.email, p.plan, p.dataset])).toEqual([
      ["test-restoran@horevio.local", "restoran", "demo-restoran"],
      ["test-hotel@horevio.local", "hotel", "demo-hotel"],
    ]);
  });
  it("provjerava e-mail i testni kod", () => {
    expect(validateTestLogin("test-hotel@horevio.local", "2026")).toBeNull();
    expect(validateTestLogin("nije-email", "2026")).toMatch(/e-mail/);
    expect(validateTestLogin("a@b.hr", "1234")).toMatch(/kod/);
  });
  it("poznati e-mail vraća profil, nepoznati novi prazni profil na paketu Besplatno", () => {
    expect(profileForEmail(" Test-Hotel@horevio.local ").id).toBe("test-hotel");
    const c = profileForEmail("chef@primjer.hr", "Konoba Primjer");
    expect(c).toMatchObject({ id: "custom-chef-primjer-hr", plan: "free", dataset: null, name: "Konoba Primjer" });
  });
  it("sesija se sprema, mijenja paket i briše odjavom", () => {
    const s = mem();
    expect(readSession(s)).toBeNull();
    startSession(TEST_PROFILES[1], s, new Date("2026-12-17T10:00:00Z"));
    expect(readSession(s)).toMatchObject({ profileId: "test-hotel", plan: "hotel", startedAt: "2026-12-17T10:00:00.000Z" });
    expect(updateSessionPlan("free", s)?.plan).toBe("free");
    expect(readSession(s)?.plan).toBe("free");
    endSession(s);
    expect(s.m.has(TEST_SESSION_KEY)).toBe(false);
    expect(updateSessionPlan("hotel", s)).toBeNull();
  });
  it("podaci profila imaju zaseban ključ", () => {
    const s = mem();
    expect(hasProfileData("test-hotel", s)).toBe(false);
    s.setItem(profileDataKey("test-hotel"), "{}");
    expect(hasProfileData("test-hotel", s)).toBe(true);
    clearProfileData("test-hotel", s);
    expect(hasProfileData("test-hotel", s)).toBe(false);
    expect(profileDataKey("test-restoran")).not.toBe(profileDataKey("test-hotel"));
  });
  it("oštećena sesija se ignorira", () => {
    const s = mem();
    s.setItem(TEST_SESSION_KEY, "{nije json");
    expect(readSession(s)).toBeNull();
  });
});

describe("paketi i testni OCR", () => {
  it("ograničenja paketa", () => {
    expect(planLimits("free")).toMatchObject({ outlets: 1, dishes: 25, photoOcr: false });
    expect(canAddDish("free", 24)).toBe(true);
    expect(canAddDish("free", 25)).toBe(false);
    expect(canAddDish("restoran", 500)).toBe(true);
    expect(canEnableOutlet("restoran", 1)).toBe(true);
    expect(canEnableOutlet("restoran", 2)).toBe(false);
    expect(canEnableOutlet("hotel", 3)).toBe(true);
  });
  it("testni OCR složi račun od postojećih namirnica uz +7 %", () => {
    const inv = testOcrInvoice([{ name: "Brancin", unit: "kg", price: 10, supplier: "Ribarnica" }, { name: "Mlijeko", unit: "l", price: 1 }], "2026-12-17");
    expect(inv.supplier).toBe("Ribarnica");
    expect(inv.lines).toHaveLength(2);
    expect(inv.lines[0]).toMatchObject({ name: "Brancin", unitPrice: 10.7, quantity: 5, unitCode: "KGM", lineTotal: 53.5 });
    expect(testOcrInvoice([], "2026-12-17").lines.length).toBeGreaterThan(0);
  });
});
