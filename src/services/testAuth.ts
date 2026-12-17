import type { PlanId } from "../lib/types";

/**
 * Interna testna prijava. Radi bez poslužitelja: sesija i podaci profila spremaju se samo
 * u localStorage ovog preglednika. Testni kod nije lozinka ni tajna; služi da se prođe obrazac.
 */
export const TEST_ACCESS_CODE = "2026";
export const TEST_SESSION_KEY = "horevio:test-session";
export type TestSeed = "primjer" | "prazno";
export type TestDataset = "demo-restoran" | "demo-hotel" | null;

export interface TestProfile { id: string; email: string; name: string; plan: PlanId; dataset: TestDataset }
export interface TestSession { profileId: string; email: string; name: string; plan: PlanId; startedAt: string }

export const TEST_PROFILES: TestProfile[] = [
  { id: "test-restoran", email: "test-restoran@horevio.local", name: "Testni restoran", plan: "restoran", dataset: "demo-restoran" },
  { id: "test-hotel", email: "test-hotel@horevio.local", name: "Testni hotel", plan: "hotel", dataset: "demo-hotel" },
];

interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
const ls = (): KV | null => (typeof localStorage !== "undefined" ? localStorage : null);

export const profileDataKey = (profileId: string) => `horevio:test:${profileId}:v1`;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Profil za upisani e-mail: poznati testni profil ili novi prazni profil (paket Besplatno). */
export function profileForEmail(email: string, name?: string): TestProfile {
  const e = email.trim().toLowerCase();
  const known = TEST_PROFILES.find((p) => p.email === e);
  if (known) return known;
  const slug = e.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
  return { id: "custom-" + slug, email: e, name: name?.trim() || e.split("@")[0], plan: "free", dataset: null };
}

/** Provjera obrasca. Vraća poruku greške ili null. */
export function validateTestLogin(email: string, code: string): string | null {
  if (!EMAIL.test(email.trim())) return "Upiši ispravan e-mail, npr. test-hotel@horevio.local.";
  if (code.trim() !== TEST_ACCESS_CODE) return "Pogrešan testni kod.";
  return null;
}

export function readSession(store: KV | null = ls()): TestSession | null {
  try {
    const raw = store?.getItem(TEST_SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as TestSession;
    return s && typeof s.profileId === "string" && typeof s.email === "string" ? s : null;
  } catch {
    return null;
  }
}

export function startSession(profile: TestProfile, store: KV | null = ls(), now = new Date()): TestSession {
  const s: TestSession = { profileId: profile.id, email: profile.email, name: profile.name, plan: profile.plan, startedAt: now.toISOString() };
  store?.setItem(TEST_SESSION_KEY, JSON.stringify(s));
  return s;
}

export function updateSessionPlan(plan: PlanId, store: KV | null = ls()): TestSession | null {
  const s = readSession(store);
  if (!s) return null;
  const next = { ...s, plan };
  store?.setItem(TEST_SESSION_KEY, JSON.stringify(next));
  return next;
}

export function endSession(store: KV | null = ls()) {
  store?.removeItem(TEST_SESSION_KEY);
}

export function hasProfileData(profileId: string, store: KV | null = ls()): boolean {
  return Boolean(store?.getItem(profileDataKey(profileId)));
}

export function clearProfileData(profileId: string, store: KV | null = ls()) {
  store?.removeItem(profileDataKey(profileId));
}
