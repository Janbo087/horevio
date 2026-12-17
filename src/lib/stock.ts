import type { CountLine, Ingredient, Outlet } from "./types";

export const stockIn = (i: Ingredient, outlet: Outlet | "all") =>
  outlet === "all" ? Object.values(i.stock).reduce((s, v) => s + (v ?? 0), 0) : i.stock[outlet] ?? 0;

export const isLowStock = (i: Ingredient) => i.minStock > 0 && stockIn(i, "all") < i.minStock;

export const stockValue = (ings: Ingredient[], outlet: Outlet | "all") => ings.reduce((s, i) => s + stockIn(i, outlet) * i.price, 0);

export interface VarianceLine extends CountLine { diff: number; value: number }

/** Razlika inventure: (izbrojano − očekivano) × nabavna cijena. Manjak je negativan. */
export function stockVariance(lines: CountLine[], prices: Map<string, number>): { lines: VarianceLine[]; total: number; shortage: number; surplus: number } {
  const out = lines.map((l) => {
    const diff = l.counted - l.expected;
    return { ...l, diff, value: diff * (prices.get(l.ingredientId) ?? 0) };
  });
  return {
    lines: out,
    total: out.reduce((s, l) => s + l.value, 0),
    shortage: out.filter((l) => l.value < 0).reduce((s, l) => s + l.value, 0),
    surplus: out.filter((l) => l.value > 0).reduce((s, l) => s + l.value, 0),
  };
}
