// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { restoranDemo, restoranInvoiceXml } from "./restoran";
import { hotelDemo, hotelInvoiceXml } from "./hotel";
import { parseUblInvoice, matchIngredient } from "../lib/ubl";
import { applyInvoice } from "../lib/applyInvoice";
import { fcStatus } from "../lib/calc";
import { normalizeState, emptyState } from "../lib/state";

describe.each([["restoran", restoranDemo, restoranInvoiceXml], ["hotel", hotelDemo, hotelInvoiceXml]] as const)("simulacija %s", (_n, make, xml) => {
  const s = make();
  it("svi normativi, doručak, banketi i otpad pokazuju na postojeće podatke", () => {
    const ids = new Set(s.ingredients.map((i) => i.id));
    const dishIds = new Set(s.dishes.map((d) => d.id));
    s.dishes.forEach((d) => d.lines.forEach((l) => expect(ids.has(l.ingredientId), `${d.name}: ${l.ingredientId}`).toBe(true)));
    s.breakfast.items.forEach((b) => expect(ids.has(b.ingredientId)).toBe(true));
    s.banquets.forEach((b) => b.items.forEach((it) => expect(dishIds.has(it.dishId)).toBe(true)));
    s.waste.forEach((w) => expect(ids.has(w.ingredientId)).toBe(true));
    s.tempLogs.forEach((l) => expect(s.devices.some((d) => d.id === l.deviceId)).toBe(true));
    const enabled = new Set(s.settings.outlets.filter((o) => o.enabled).map((o) => o.id));
    s.dishes.forEach((d) => expect(enabled.has(d.outlet)).toBe(true));
  });
  it("jasno je označena kao fiktivna", () => {
    expect(s.settings.businessName).toMatch(/fiktivno/);
    expect(s.kind.startsWith("demo-")).toBe(true);
  });
  it("povijest cijena završava trenutnom cijenom", () => {
    s.ingredients.forEach((i) => {
      expect(i.history.length).toBe(6);
      expect(i.history[5].price).toBe(i.price);
      expect(i.history[4].price).toBe(i.prevPrice);
    });
  });
  it("fiktivni eRačun se povezuje s namirnicama i diže food cost", () => {
    const inv = parseUblInvoice(xml());
    const map = inv.lines.map((l) => matchIngredient(l.name, s.ingredients)?.id ?? "new");
    expect(map.filter((m) => m === "new")).toHaveLength(0);
    const r = applyInvoice(s, inv, map, "xml", "2026-12-17");
    expect(r.impact.length).toBeGreaterThan(0);
    expect(r.impact.some((x) => x.after.foodCostPct > x.before.foodCostPct)).toBe(true);
    expect(r.next.invoices).toHaveLength(s.invoices.length + 1);
  });
});

describe("scenarij poskupljenja u restoranu", () => {
  it("hobotnica +18 % prebacuje jelo u višu zonu food costa", () => {
    const s = restoranDemo();
    const inv = parseUblInvoice(restoranInvoiceXml());
    const r = applyInvoice(s, inv, inv.lines.map((l) => matchIngredient(l.name, s.ingredients)!.id), "xml", "2026-12-17");
    const hob = r.impact.find((x) => x.dish.id === "hob-krumpir")!;
    expect(fcStatus(hob.before.foodCostPct)).toBe("warn");
    expect(fcStatus(hob.after.foodCostPct)).toBe("bad");
    const salata = r.impact.find((x) => x.dish.id === "salata-hob")!;
    expect(fcStatus(salata.before.foodCostPct)).toBe("ok");
    expect(fcStatus(salata.after.foodCostPct)).toBe("warn");
    expect(r.next.ingredients.find((i) => i.id === "hobotnica")!.history.slice(-1)[0].price).toBe(16.8);
  });
});

describe("stanje i migracija", () => {
  it("prazno stanje i sigurnosna kopija verzije 1", () => {
    expect(emptyState().ingredients).toHaveLength(0);
    const v1 = { schema: 1, isSample: false, settings: { businessName: "X" }, ingredients: [{ id: "a", name: "A", category: "", unit: "kg", price: 1, prevPrice: 1, supplier: "", allergens: [] }], dishes: [{ id: "d", name: "D", outlet: "restoran", category: "", price: 5, basePrice: 5, vat: 13, lines: [] }], breakfast: { guests: 0, budgetPerGuest: 4.5, items: [] }, waste: [] };
    const s = normalizeState(v1, "own");
    expect(s.schema).toBe(2);
    expect(s.ingredients[0].history).toEqual([]);
    expect(s.dishes[0].sales).toBe(0);
    expect(s.settings.outlets.length).toBe(4);
    expect(() => normalizeState({ schema: 9 })).toThrow();
  });
});
