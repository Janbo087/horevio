export type Unit = "kg" | "l" | "kom";
export type Outlet = "restoran" | "bar" | "dorucak" | "room";
export type AllergenId =
  | "gluten" | "rakovi" | "jaja" | "riba" | "kikiriki" | "soja" | "mlijeko"
  | "orasasti" | "celer" | "gorusica" | "sezam" | "sulfiti" | "lupina" | "mekusci";
export type VatRate = 13 | 25;
export type WasteReason = "priprema" | "istek" | "povrat" | "ostecenje";

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  unit: Unit;
  /** Trenutna nabavna cijena po jedinici, bez PDV-a (EUR). */
  price: number;
  /** Prethodna nabavna cijena po jedinici (EUR). */
  prevPrice: number;
  supplier: string;
  allergens: AllergenId[];
  updatedAt?: string;
}

export interface RecipeLine {
  ingredientId: string;
  /** Neto količina po porciji (na tanjuru), u jedinici namirnice. */
  qty: number;
  /** Prinos nakon čišćenja / pripreme, 1–100 %. */
  yieldPct: number;
}

export interface Dish {
  id: string;
  name: string;
  outlet: Outlet;
  category: string;
  /** Prodajna cijena s PDV-om (EUR). */
  price: number;
  /** Bazna cijena na dan 10. 9. 2026. (ili dan uvođenja u ponudu), s PDV-om (EUR). */
  basePrice: number;
  vat: VatRate;
  lines: RecipeLine[];
}

export interface BreakfastItem { ingredientId: string; /** količina po gostu */ qtyPerGuest: number; }
export interface Breakfast { guests: number; budgetPerGuest: number; items: BreakfastItem[]; }

export interface WasteEntry {
  id: string;
  date: string;
  outlet: Outlet;
  ingredientId: string;
  qty: number;
  reason: WasteReason;
  /** Trošak zamrznut u trenutku unosa (EUR). */
  cost: number;
}

export interface Settings {
  businessName: string;
  oib: string;
  objectType: string;
  address: string;
  outletCode: string;
  targetFoodCost: number;
}

export interface AppState {
  schema: 1;
  isSample: boolean;
  settings: Settings;
  ingredients: Ingredient[];
  dishes: Dish[];
  breakfast: Breakfast;
  waste: WasteEntry[];
}
