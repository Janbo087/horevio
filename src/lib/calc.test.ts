import { describe, expect, it } from "vitest";
import { banquetQuote, breakfastTotals, dishMetrics, grossQty, inheritedAllergens, netPrice, priceMap, simulate, suggestedPrice } from "./calc";
import type { Banquet, Dish, Ingredient } from "./types";

const ing = (id: string, price: number, allergens: Ingredient["allergens"] = [], unit: Ingredient["unit"] = "kg"): Ingredient => ({ id, name: id, category: "", unit, price, prevPrice: price, supplier: "", allergens, history: [], stock: {}, minStock: 0 });
const ings: Ingredient[] = [ing("fish", 20, ["riba"]), ing("flour", 1, ["gluten"]), ing("egg", 0.3, ["jaja", "gluten"], "kom")];
const dish: Dish = { id: "d", name: "Test", outlet: "restoran", category: "", price: 22.6, basePrice: 22.6, vat: 13, sales: 10, lines: [{ ingredientId: "fish", qty: 0.2, yieldPct: 50 }, { ingredientId: "flour", qty: 0.1, yieldPct: 100 }] };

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
    expect(grossQty(1, 0)).toBe(1);
  });
  it("trošak, food cost % i marža", () => {
    const m = dishMetrics(dish, priceMap(ings));
    expect(m.cost).toBeCloseTo(8.1);
    expect(m.net).toBeCloseTo(20);
    expect(m.foodCostPct).toBeCloseTo(40.5);
    expect(m.margin).toBeCloseTo(11.9);
  });
  it("simulator mijenja samo odabranu namirnicu", () => {
    const [row] = simulate([dish], ings, "fish", 10);
    expect(row.after.cost).toBeCloseTo(8 * 1.1 + 0.1);
    expect(simulate([dish], ings, "egg", 10)).toHaveLength(0);
    expect(simulate([dish], ings, "all", -20)[0].after.cost).toBeCloseTo(8.1 * 0.8);
  });
  it("prijedlog cijene za ciljani food cost, zaokruženo naviše na 0,10 €", () => {
    expect(suggestedPrice(3, 30, 13)).toBeCloseTo(11.3);
    expect(suggestedPrice(8.1, 30, 13)).toBeCloseTo(30.6); // 30,51 → 30,60
    expect(suggestedPrice(0, 30, 13)).toBe(0);
  });
});

describe("doručak i banketi", () => {
  it("trošak doručka po gostu", () => {
    const t = breakfastTotals({ guests: 65, budgetPerGuest: 1, items: [{ ingredientId: "egg", qtyPerGuest: 2 }, { ingredientId: "flour", qtyPerGuest: 0.5 }] }, priceMap(ings));
    expect(t.perGuest).toBeCloseTo(1.1);
    expect(t.total).toBeCloseTo(71.5);
    expect(t.overBudget).toBe(true);
  });
  it("kalkulacija banketa", () => {
    const b: Banquet = { id: "b", name: "Test", date: "2027-01-10", guests: 100, items: [{ dishId: "d", qtyPerGuest: 0.5 }], pricePerPerson: 22.6, extraCostPerPerson: 2, vat: 13 };
    const q = banquetQuote(b, [dish], priceMap(ings), 30);
    expect(q.foodCostPerPerson).toBeCloseTo(4.05);
    expect(q.costPerPerson).toBeCloseTo(6.05);
    expect(q.totalCost).toBeCloseTo(605);
    expect(q.revenueNet).toBeCloseTo(2000);
    expect(q.revenueGross).toBeCloseTo(2260);
    expect(q.margin).toBeCloseTo(1395);
    expect(q.foodCostPct).toBeCloseTo(20.25);
    expect(q.suggestedPerPerson).toBeCloseTo(15.3 + 2.26);
  });
});

describe("alergeni", () => {
  it("nasljeđuju se iz sastojaka, bez duplikata, po EU redoslijedu", () => {
    const d: Dish = { ...dish, lines: [...dish.lines, { ingredientId: "egg", qty: 1, yieldPct: 100 }] };
    expect(inheritedAllergens(d, ings)).toEqual(["gluten", "jaja", "riba"]);
  });
});
