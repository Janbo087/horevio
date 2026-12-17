import { hasServerFunctions } from "./config";
import type { BillingInterval, PlanId } from "../lib/types";
import { accessToken } from "./auth";

export async function billingStatus(): Promise<{ configured: boolean }> {
  if (!hasServerFunctions) return { configured: false };
  try {
    const r = await fetch("/api/stripe-checkout", { method: "GET" });
    if (!r.ok) return { configured: false };
    const j = (await r.json()) as { configured?: boolean };
    return { configured: Boolean(j.configured) };
  } catch {
    return { configured: false };
  }
}

/** Pokreće Stripe Checkout i vraća URL na koji treba preusmjeriti. */
export async function startCheckout(plan: Exclude<PlanId, "free">, interval: BillingInterval, email?: string): Promise<string> {
  const token = await accessToken();
  const r = await fetch("/api/stripe-checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ plan, interval, email }),
  });
  const j = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!r.ok || !j.url) throw new Error(j.error ?? "Plaćanje trenutno nije dostupno.");
  return j.url;
}
