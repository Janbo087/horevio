import { describe, expect, it } from "vitest";
import { dishMetrics, grossQty, inheritedAllergens, netPrice, priceMap, simulate, breakfastTotals } from "./calc";
import type { Dish, Ingredient } from "./types";

const ings: Ingredient[] = [
  { id: "fish", name: "Riba", category: "", unit: "kg", price: 20, prevPrice: 18, supplier: "", allergens: ["riba"] },
  { id: "flour", name: "Brašno", category: "", unit: "kg", price: 1, prevPrice: 1, supplier: "", allergens: ["gluten"] },
  { id: "egg", name: "Jaja", category: "", unit: "kom", price: 0.3, prevPrice: 0.3, supplier: "", allergens: ["jaja", "gluten"] },
];
const dish: Dish = {
  id: "d", name: "Test", outlet: "restoran", category: "", price: 22.6, basePrice: 22.6, vat: 13,
  lines: [
    { ingredientId: "fish", qty: 0.2, yieldPct: 50 },
    { ingredientId: "flour", qty: 0.1, yieldPct: 100 },
  ],
};

describe("PDV i neto cijena", () => {
  it("izračunava neto cijenu bez PDV-a", () => {
    expect(netPrice(22.6, 13)).toBeCloseTo(20, 10);
    expect(netPrice(12.5, 25)).toBeCloseTo(10, 10);
  });
});

describe("food cost s prinosom", () => {
  it("bruto količina = neto / prinos", () => {
    expect(grossQty(0.2, 50)).toBeCloseTo(0.4);
    expect(grossQty(1, 100)).toBe(1);
    expect(grossQty(1, 0)).toBe(1); // prazan prinos = 100 %
  });
  it("trošak, food cost % i marža", () => {
    const m = dishMetrics(dish, priceMap(ings));
    // riba: 0,2 kg neto / 50 % = 0,4 kg × 20 € = 8 €; brašno 0,1 × 1 = 0,10 €
    expect(m.cost).toBeCloseTo(8.1);
    expect(m.net).toBeCloseTo(20);
    expect(m.foodCostPct).toBeCloseTo(40.5);
    expect(m.margin).toBeCloseTo(11.9);
  });
  it("simulator mijenja samo odabranu namirnicu", () => {
    const [row] = simulate([dish], ings, "fish", 10);
    expect(row.after.cost).toBeCloseTo(8 * 1.1 + 0.1);
    expect(simulate([dish], ings, "egg", 10)).toHaveLength(0);
  });
  it("trošak doručka po gostu", () => {
    const t = breakfastTotals({ guests: 10, budgetPerGuest: 1, items: [{ ingredientId: "egg", qtyPerGuest: 2 }, { ingredientId: "flour", qtyPerGuest: 0.5 }] }, priceMap(ings));
    expect(t.perGuest).toBeCloseTo(1.1);
    expect(t.total).toBeCloseTo(11);
    expect(t.overBudget).toBe(true);
  });
});

describe("alergeni", () => {
  it("nasljeđuju se iz sastojaka, bez duplikata, po EU redoslijedu", () => {
    const d: Dish = { ...dish, lines: [...dish.lines, { ingredientId: "egg", qty: 1, yieldPct: 100 }] };
    expect(inheritedAllergens(d, ings)).toEqual(["gluten", "jaja", "riba"]);
  });
});
