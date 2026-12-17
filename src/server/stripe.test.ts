import { describe, expect, it } from "vitest";
import { formEncode, hmacSha256Hex, verifyStripeSignature } from "../../server/stripe";

describe("Stripe webhook potpis", () => {
  const secret = "whsec_test";
  const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
  it("prihvaća ispravan potpis", async () => {
    const t = 1_800_000_000;
    const sig = await hmacSha256Hex(secret, `${t}.${payload}`);
    expect(await verifyStripeSignature(payload, `t=${t},v1=${sig}`, secret, 300, t + 10)).toBe(true);
  });
  it("odbija krivi potpis, istekli potpis i prazno zaglavlje", async () => {
    const t = 1_800_000_000;
    const sig = await hmacSha256Hex(secret, `${t}.${payload}`);
    expect(await verifyStripeSignature(payload + " ", `t=${t},v1=${sig}`, secret, 300, t)).toBe(false);
    expect(await verifyStripeSignature(payload, `t=${t},v1=${sig}`, secret, 300, t + 1000)).toBe(false);
    expect(await verifyStripeSignature(payload, null, secret)).toBe(false);
  });
  it("kodira ugniježđene parametre za Stripe API", () => {
    const s = formEncode({ mode: "subscription", line_items: [{ price: "price_1", quantity: 1 }], metadata: { plan: "hotel" } });
    expect(s).toBe("mode=subscription&line_items%5B0%5D%5Bprice%5D=price_1&line_items%5B0%5D%5Bquantity%5D=1&metadata%5Bplan%5D=hotel");
  });
});
