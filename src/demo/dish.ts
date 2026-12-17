import type { Dish, Outlet, VatRate } from "../lib/types";
export const dish = (id: string, name: string, outlet: Outlet, category: string, price: number, basePrice: number, vat: VatRate, sales: number, lines: [string, number, number][], method?: string): Dish => ({
  id, name, outlet, category, price, basePrice, vat, sales, method,
  lines: lines.map(([ingredientId, qty, yieldPct]) => ({ ingredientId, qty, yieldPct })),
});
