import type { AppState } from "../lib/types";
import { normalizeState } from "../lib/state";
import { getSupabase } from "./auth";

/** Organizacija prijavljenog korisnika (stvara je okidač pri registraciji). */
export async function myOrganizationId(): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await (await sb).from("memberships").select("organization_id").limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.organization_id ?? null;
}

export async function pushSnapshot(state: AppState): Promise<string> {
  const sb = getSupabase();
  if (!sb) throw new Error("Sinkronizacija u oblaku trenutačno je u pripremi.");
  const org = await myOrganizationId();
  if (!org) throw new Error("Korisnik nema organizaciju.");
  const at = new Date().toISOString();
  const { error } = await (await sb).from("workspace_snapshots").upsert({ organization_id: org, data: state, updated_at: at });
  if (error) throw new Error(error.message);
  return at;
}

export async function pullSnapshot(): Promise<AppState | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const org = await myOrganizationId();
  if (!org) return null;
  const { data, error } = await (await sb).from("workspace_snapshots").select("data").eq("organization_id", org).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.data ? normalizeState(data.data, "own") : null;
}

export async function mySubscription(): Promise<{ plan: string; status: string; current_period_end: string | null } | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const org = await myOrganizationId();
  if (!org) return null;
  const { data } = await (await sb).from("subscriptions").select("plan,status,current_period_end").eq("organization_id", org).maybeSingle();
  return data ?? null;
}
