import type { AppState, Dish } from "./types";
import type { ParsedInvoice } from "./ubl";
import { dishMetrics, priceMap, type DishMetrics } from "./calc";

export type LineMapping = string | "new" | "skip";
export interface ImpactRow { dish: Dish; before: DishMetrics; after: DishMetrics }
export interface ApplyResult { next: AppState; updated: number; created: number; impact: ImpactRow[] }

const uidLocal = () => Math.random().toString(36).slice(2, 10);

/** Primjenjuje eRačun: nove cijene, povijest cijena, zapis računa i utjecaj na normative. */
export function applyInvoice(state: AppState, inv: ParsedInvoice, map: LineMapping[], source: "xml" | "foto", today: string): ApplyResult {
  const date = inv.date || today;
  const ings = state.ingredients.map((i) => ({ ...i, history: [...i.history] }));
  const touched = new Set<string>();
  let created = 0;
  inv.lines.forEach((l, idx) => {
    const m = map[idx] ?? "skip";
    if (m === "skip") return;
    const price = Math.round(l.unitPrice * 10000) / 10000;
    if (m === "new") {
      const id = uidLocal();
      ings.push({ id, name: l.name, category: "Ostalo", unit: l.unit, price, prevPrice: price, supplier: inv.supplier, allergens: [], updatedAt: date, history: [{ date, price, supplier: inv.supplier }], stock: {}, minStock: 0 });
      touched.add(id);
      created++;
      return;
    }
    const i = ings.find((x) => x.id === m);
    if (!i) return;
    i.prevPrice = i.price;
    i.price = price;
    i.supplier = inv.supplier;
    i.updatedAt = date;
    i.history.push({ date, price, supplier: inv.supplier });
    touched.add(i.id);
  });
  const before = priceMap(state.ingredients);
  const after = priceMap(ings);
  const impact = state.dishes
    .filter((d) => d.lines.some((l) => touched.has(l.ingredientId)))
    .map((dish) => ({ dish, before: dishMetrics(dish, before), after: dishMetrics(dish, after) }))
    .sort((a, b) => b.after.foodCostPct - b.before.foodCostPct - (a.after.foodCostPct - a.before.foodCostPct));
  const total = inv.lines.reduce((s, l) => s + (l.lineTotal || l.quantity * l.unitPrice), 0);
  const next: AppState = {
    ...state,
    ingredients: ings,
    invoices: [{ id: uidLocal(), number: inv.number || "bez broja", date, supplier: inv.supplier, lines: inv.lines.length, total: Math.round(total * 100) / 100, source }, ...state.invoices],
  };
  return { next, updated: touched.size - created, created, impact };
}
