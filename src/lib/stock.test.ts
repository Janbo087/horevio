import { describe, expect, it } from "vitest";
import { isLowStock, stockIn, stockValue, stockVariance } from "./stock";
import type { Ingredient } from "./types";

const i: Ingredient = { id: "a", name: "A", category: "", unit: "kg", price: 10, prevPrice: 10, supplier: "", allergens: [], history: [], stock: { restoran: 2, bar: 1.5 }, minStock: 4 };

describe("skladište", () => {
  it("zaliha po prodajnom mjestu i ukupno", () => {
    expect(stockIn(i, "restoran")).toBe(2);
    expect(stockIn(i, "dorucak")).toBe(0);
    expect(stockIn(i, "all")).toBe(3.5);
    expect(stockValue([i], "all")).toBe(35);
    expect(isLowStock(i)).toBe(true);
    expect(isLowStock({ ...i, minStock: 0 })).toBe(false);
  });
  it("razlika inventure u eurima", () => {
    const v = stockVariance(
      [{ ingredientId: "a", expected: 5, counted: 4 }, { ingredientId: "b", expected: 2, counted: 2.5 }],
      new Map([["a", 10], ["b", 4]]),
    );
    expect(v.lines[0].value).toBe(-10);
    expect(v.lines[1].value).toBe(2);
    expect(v.total).toBe(-8);
    expect(v.shortage).toBe(-10);
    expect(v.surplus).toBe(2);
  });
});
