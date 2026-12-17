import type { AppState, Ingredient, Dish, WorkspaceKind } from "./types";
import { defaultOutlets } from "./constants";

export function emptyState(): AppState {
  return {
    schema: 2,
    kind: "own",
    settings: { businessName: "", oib: "", objectType: "Restoran", address: "", outletCode: "PM1", targetFoodCost: 30, outlets: defaultOutlets(["restoran"]), plan: "free", billing: "monthly" },
    ingredients: [],
    dishes: [],
    breakfast: { guests: 0, budgetPerGuest: 4.5, items: [] },
    waste: [],
    banquets: [],
    devices: [
      { id: "dev-hladnjak", name: "Hladnjak", min: 0, max: 4 },
      { id: "dev-zamrzivac", name: "Zamrzivač", min: -25, max: -18 },
    ],
    tempLogs: [],
    deliveries: [],
    counts: [],
    invoices: [],
  };
}

const arr = <T,>(v: unknown, fallback: T[] = []): T[] => (Array.isArray(v) ? (v as T[]) : fallback);

/** Prihvaća sigurnosnu kopiju verzije 1 ili 2 i vraća potpuno stanje verzije 2. */
export function normalizeState(x: unknown, kind?: WorkspaceKind): AppState {
  const s = x as Omit<Partial<AppState>, "schema"> & { schema?: number };
  if (!s || typeof s !== "object" || (s.schema !== 1 && s.schema !== 2)) throw new Error("Nepoznat format sigurnosne kopije.");
  if (!Array.isArray(s.ingredients) || !Array.isArray(s.dishes)) throw new Error("Sigurnosna kopija nema namirnice ili normative.");
  const base = emptyState();
  const settings = { ...base.settings, ...(s.settings ?? {}) };
  if (!Array.isArray(settings.outlets) || !settings.outlets.length) settings.outlets = base.settings.outlets;
  return {
    ...base,
    kind: kind ?? (s.kind as WorkspaceKind) ?? "own",
    settings,
    ingredients: s.ingredients.map((i: Ingredient) => ({ ...i, allergens: arr(i.allergens), history: arr(i.history), stock: i.stock ?? {}, minStock: i.minStock ?? 0 })),
    dishes: s.dishes.map((d: Dish) => ({ ...d, lines: arr(d.lines), sales: d.sales ?? 0 })),
    breakfast: s.breakfast && Array.isArray(s.breakfast.items) ? s.breakfast : base.breakfast,
    waste: arr(s.waste),
    banquets: arr(s.banquets),
    devices: arr(s.devices, base.devices),
    tempLogs: arr(s.tempLogs),
    deliveries: arr(s.deliveries),
    counts: arr(s.counts),
    invoices: arr(s.invoices),
    schema: 2,
  };
}
