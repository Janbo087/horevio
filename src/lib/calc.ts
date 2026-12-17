import type { AllergenId, Banquet, Breakfast, Dish, Ingredient, RecipeLine } from "./types";
import { ALLERGENS, FC_AMBER, FC_GREEN } from "./constants";

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Neto cijena bez PDV-a iz bruto cijene s PDV-om. */
export function netPrice(grossWithVat: number, vatPct: number): number {
  return grossWithVat / (1 + vatPct / 100);
}

/** Bruto količina koju treba nabaviti za zadanu neto količinu, uz prinos %. */
export function grossQty(netQty: number, yieldPct: number): number {
  const y = Math.min(100, Math.max(1, yieldPct || 100));
  return netQty / (y / 100);
}

export type PriceMap = Map<string, number>;
export const priceMap = (ings: Ingredient[], factor: (i: Ingredient) => number = () => 1): PriceMap =>
  new Map(ings.map((i) => [i.id, i.price * factor(i)]));

/** Trošak jedne stavke normativa: bruto količina × nabavna cijena. */
export function lineCost(line: RecipeLine, prices: PriceMap): number {
  const p = prices.get(line.ingredientId) ?? 0;
  return grossQty(line.qty, line.yieldPct) * p;
}

export function dishCost(dish: Dish, prices: PriceMap): number {
  return dish.lines.reduce((s, l) => s + lineCost(l, prices), 0);
}

export interface DishMetrics {
  net: number;
  cost: number;
  foodCostPct: number;
  margin: number;
}

export function dishMetrics(dish: Dish, prices: PriceMap): DishMetrics {
  const net = netPrice(dish.price, dish.vat);
  const cost = dishCost(dish, prices);
  const foodCostPct = net > 0 ? (cost / net) * 100 : 0;
  return { net, cost, foodCostPct, margin: net - cost };
}

/** Alergeni jela naslijeđeni iz svih sastojaka, poredani po EU listi. */
export function inheritedAllergens(dish: Dish, ingredients: Ingredient[]): AllergenId[] {
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const set = new Set<AllergenId>();
  for (const l of dish.lines) byId.get(l.ingredientId)?.allergens.forEach((a) => set.add(a));
  return ALLERGENS.map((a) => a.id).filter((id) => set.has(id));
}

export type FcStatus = "ok" | "warn" | "bad";
export function fcStatus(pct: number): FcStatus {
  if (pct <= FC_GREEN) return "ok";
  if (pct <= FC_AMBER) return "warn";
  return "bad";
}

export function priceChangePct(prev: number, curr: number): number {
  if (!prev) return 0;
  return ((curr - prev) / prev) * 100;
}

export function breakfastTotals(b: Breakfast, prices: PriceMap) {
  const perGuest = b.items.reduce((s, it) => s + it.qtyPerGuest * (prices.get(it.ingredientId) ?? 0), 0);
  const total = perGuest * Math.max(0, b.guests);
  return { perGuest, total, diff: perGuest - b.budgetPerGuest, overBudget: perGuest > b.budgetPerGuest };
}

export interface SimRow { dish: Dish; before: DishMetrics; after: DishMetrics }
/** "Što ako?": promjena cijene jedne namirnice (ili svih) za pct %. */
export function simulate(dishes: Dish[], ingredients: Ingredient[], ingredientId: string | "all", pct: number): SimRow[] {
  const base = priceMap(ingredients);
  const changed = priceMap(ingredients, (i) => (ingredientId === "all" || i.id === ingredientId ? 1 + pct / 100 : 1));
  return dishes
    .filter((d) => ingredientId === "all" || d.lines.some((l) => l.ingredientId === ingredientId))
    .map((dish) => ({ dish, before: dishMetrics(dish, base), after: dishMetrics(dish, changed) }));
}

/** Prodajna cijena s PDV-om koja drži ciljani food cost; zaokruženo naviše na 0,10 €. */
export function suggestedPrice(cost: number, targetFcPct: number, vatPct: number): number {
  if (cost <= 0 || targetFcPct <= 0) return 0;
  const gross = (cost / (targetFcPct / 100)) * (1 + vatPct / 100);
  return Math.ceil(round2(gross) * 10 - 1e-9) / 10;
}

export interface BanquetQuote {
  foodCostPerPerson: number;
  costPerPerson: number;
  totalCost: number;
  netPerPerson: number;
  revenueNet: number;
  revenueGross: number;
  margin: number;
  marginPct: number;
  foodCostPct: number;
  suggestedPerPerson: number;
}

/** Kalkulacija banketa: trošak jela iz normativa + dodatni trošak po osobi. */
export function banquetQuote(b: Banquet, dishes: Dish[], prices: PriceMap, targetFcPct: number): BanquetQuote {
  const byId = new Map(dishes.map((d) => [d.id, d]));
  const foodCostPerPerson = b.items.reduce((s, it) => {
    const d = byId.get(it.dishId);
    return s + (d ? dishCost(d, prices) * it.qtyPerGuest : 0);
  }, 0);
  const costPerPerson = foodCostPerPerson + b.extraCostPerPerson;
  const guests = Math.max(0, b.guests);
  const netPerPerson = netPrice(b.pricePerPerson, b.vat);
  const revenueNet = netPerPerson * guests;
  const totalCost = costPerPerson * guests;
  const margin = revenueNet - totalCost;
  return {
    foodCostPerPerson,
    costPerPerson,
    totalCost,
    netPerPerson,
    revenueNet,
    revenueGross: b.pricePerPerson * guests,
    margin,
    marginPct: revenueNet > 0 ? (margin / revenueNet) * 100 : 0,
    foodCostPct: netPerPerson > 0 ? (foodCostPerPerson / netPerPerson) * 100 : 0,
    suggestedPerPerson: suggestedPrice(foodCostPerPerson, targetFcPct, b.vat) + round2(b.extraCostPerPerson * (1 + b.vat / 100)),
  };
}
