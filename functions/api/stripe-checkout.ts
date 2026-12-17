import { bearer, json, type PagesContext } from "../../server/http";
import { stripeApi } from "../../server/stripe";
import { organizationForUser, userFromToken, type SupabaseEnv } from "../../server/supabase";

interface Env extends SupabaseEnv {
  STRIPE_SECRET_KEY?: string;
  STRIPE_PRICE_RESTORAN_MONTHLY?: string;
  STRIPE_PRICE_RESTORAN_YEARLY?: string;
  STRIPE_PRICE_HOTEL_MONTHLY?: string;
  STRIPE_PRICE_HOTEL_YEARLY?: string;
}

const priceId = (env: Env, plan: string, interval: string): string | undefined =>
  (<Record<string, string | undefined>>{
    "restoran:monthly": env.STRIPE_PRICE_RESTORAN_MONTHLY,
    "restoran:yearly": env.STRIPE_PRICE_RESTORAN_YEARLY,
    "hotel:monthly": env.STRIPE_PRICE_HOTEL_MONTHLY,
    "hotel:yearly": env.STRIPE_PRICE_HOTEL_YEARLY,
  })[`${plan}:${interval}`];

const configured = (env: Env) => Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_PRICE_RESTORAN_MONTHLY && env.STRIPE_PRICE_HOTEL_MONTHLY);

export const onRequestGet = async ({ env }: PagesContext<Env>) => json({ configured: configured(env) });

export const onRequestPost = async ({ request, env }: PagesContext<Env>) => {
  if (!configured(env)) return json({ error: "Online plaćanje nije uključeno (Stripe ključevi nisu postavljeni).", configured: false }, 501);
  const body = (await request.json().catch(() => ({}))) as { plan?: string; interval?: string; email?: string };
  const plan = body.plan === "hotel" ? "hotel" : body.plan === "restoran" ? "restoran" : null;
  const interval = body.interval === "yearly" ? "yearly" : "monthly";
  if (!plan) return json({ error: "Nepoznat paket." }, 400);
  const price = priceId(env, plan, interval);
  if (!price) return json({ error: "Za odabrani interval nije postavljena cijena." }, 400);

  let organizationId: string | null = null;
  let email = body.email;
  const token = bearer(request);
  if (token) {
    const user = await userFromToken(env, token);
    if (user) {
      organizationId = await organizationForUser(env, user.id);
      email = user.email ?? email;
    }
  }

  const origin = new URL(request.url).origin;
  try {
    const session = await stripeApi<{ url: string }>(env.STRIPE_SECRET_KEY!, "checkout/sessions", {
      mode: "subscription",
      line_items: [{ price, quantity: 1 }],
      success_url: `${origin}/app/postavke?placanje=uspjeh&plan=${plan}`,
      cancel_url: `${origin}/app/postavke?placanje=odustao`,
      client_reference_id: organizationId ?? undefined,
      customer_email: email || undefined,
      allow_promotion_codes: true,
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
      locale: "hr",
      metadata: { plan, interval, organization_id: organizationId ?? "" },
      subscription_data: { metadata: { plan, interval, organization_id: organizationId ?? "" } },
    });
    return json({ url: session.url });
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
};
