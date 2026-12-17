import { json, type PagesContext } from "../../server/http";
import { verifyStripeSignature } from "../../server/stripe";
import { patchSubscriptionByStripeId, supabaseReady, upsertSubscription, type SupabaseEnv } from "../../server/supabase";

interface Env extends SupabaseEnv {
  STRIPE_WEBHOOK_SECRET?: string;
}

type StripeObject = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const periodEnd = (sub: StripeObject): string | null => {
  const ts = sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end;
  return typeof ts === "number" ? new Date(ts * 1000).toISOString() : null;
};

export const onRequestPost = async ({ request, env }: PagesContext<Env>) => {
  if (!env.STRIPE_WEBHOOK_SECRET) return json({ error: "STRIPE_WEBHOOK_SECRET nije postavljen." }, 501);
  const payload = await request.text();
  const ok = await verifyStripeSignature(payload, request.headers.get("Stripe-Signature"), env.STRIPE_WEBHOOK_SECRET);
  if (!ok) return json({ error: "Neispravan potpis." }, 400);
  if (!supabaseReady(env)) return json({ received: true, stored: false });

  const event = JSON.parse(payload) as { type: string; data: { object: StripeObject } };
  const obj = event.data.object;
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const org = obj.client_reference_id || obj.metadata?.organization_id;
        if (org) {
          await upsertSubscription(env, {
            organization_id: org,
            plan: obj.metadata?.plan ?? "restoran",
            billing_interval: obj.metadata?.interval ?? "monthly",
            status: "active",
            stripe_customer_id: obj.customer,
            stripe_subscription_id: obj.subscription,
            updated_at: new Date().toISOString(),
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await patchSubscriptionByStripeId(env, obj.id, {
          status: event.type === "customer.subscription.deleted" ? "canceled" : obj.status,
          plan: obj.metadata?.plan ?? undefined,
          current_period_end: periodEnd(obj),
          cancel_at_period_end: Boolean(obj.cancel_at_period_end),
          updated_at: new Date().toISOString(),
        });
        break;
      }
      default:
        break;
    }
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
  return json({ received: true });
};
