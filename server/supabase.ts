export interface SupabaseEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

const headers = (env: SupabaseEnv) => ({
  apikey: env.SUPABASE_SERVICE_ROLE_KEY!,
  Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
  "Content-Type": "application/json",
});

export const supabaseReady = (env: SupabaseEnv) => Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);

/** Korisnik iz pristupnog tokena (JWT) prijavljenog korisnika. */
export async function userFromToken(env: SupabaseEnv, token: string): Promise<{ id: string; email?: string } | null> {
  if (!supabaseReady(env)) return null;
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY!, Authorization: `Bearer ${token}` } });
  if (!r.ok) return null;
  return (await r.json()) as { id: string; email?: string };
}

export async function organizationForUser(env: SupabaseEnv, userId: string): Promise<string | null> {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/memberships?user_id=eq.${encodeURIComponent(userId)}&select=organization_id&limit=1`, { headers: headers(env) });
  if (!r.ok) return null;
  const rows = (await r.json()) as { organization_id: string }[];
  return rows[0]?.organization_id ?? null;
}

export async function upsertSubscription(env: SupabaseEnv, row: Record<string, unknown>): Promise<void> {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/subscriptions?on_conflict=organization_id`, {
    method: "POST",
    headers: { ...headers(env), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(row),
  });
  if (!r.ok) throw new Error(`Supabase upsert ${r.status}: ${await r.text()}`);
}

export async function patchSubscriptionByStripeId(env: SupabaseEnv, stripeSubscriptionId: string, patch: Record<string, unknown>): Promise<void> {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/subscriptions?stripe_subscription_id=eq.${encodeURIComponent(stripeSubscriptionId)}`, {
    method: "PATCH",
    headers: { ...headers(env), Prefer: "return=minimal" },
    body: JSON.stringify(patch),
  });
  if (!r.ok) throw new Error(`Supabase patch ${r.status}: ${await r.text()}`);
}
