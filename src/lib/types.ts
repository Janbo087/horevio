export type Unit = "kg" | "l" | "kom";
export type Outlet = "restoran" | "bar" | "dorucak" | "room";
export type AllergenId =
  | "gluten" | "rakovi" | "jaja" | "riba" | "kikiriki" | "soja" | "mlijeko"
  | "orasasti" | "celer" | "gorusica" | "sezam" | "sulfiti" | "lupina" | "mekusci";
export type VatRate = 13 | 25;
export type WasteReason = "priprema" | "istek" | "povrat" | "ostecenje";
export type WorkspaceKind = "demo-restoran" | "demo-hotel" | "own";
export type PlanId = "free" | "restoran" | "hotel";
export type BillingInterval = "monthly" | "yearly";

export interface PricePoint { date: string; price: number; supplier?: string }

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
  /** Povijest nabavnih cijena, najstarija prva. */
  history: PricePoint[];
  /** Stanje zalihe po prodajnom mjestu, u jedinici namirnice. */
  stock: Partial<Record<Outlet, number>>;
  /** Minimalna zaliha (ukupno), ispod koje se javlja upozorenje. */
  minStock: number;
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
  /** Prodanih porcija u zadnjih 30 dana (za analizu zarade i prodaje po jelu). */
  sales: number;
  /** Kratki postupak za karticu recepta. */
  method?: string;
}

export interface BreakfastItem { ingredientId: string; qtyPerGuest: number }
export interface Breakfast { guests: number; budgetPerGuest: number; items: BreakfastItem[] }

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

export interface BanquetItem { dishId: string; qtyPerGuest: number }
export interface Banquet {
  id: string;
  name: string;
  date: string;
  guests: number;
  items: BanquetItem[];
  /** Ponuđena cijena po osobi s PDV-om (EUR). */
  pricePerPerson: number;
  /** Dodatni trošak po osobi (osoblje, dekoracija, najam), bez PDV-a (EUR). */
  extraCostPerPerson: number;
  vat: VatRate;
  note?: string;
}

export interface TempDevice { id: string; name: string; min: number; max: number }
export interface TempLog { id: string; date: string; time: string; deviceId: string; temp: number; note: string }
export interface DeliveryCheck {
  id: string;
  date: string;
  supplier: string;
  product: string;
  temp: number;
  maxTemp: number;
  packagingOk: boolean;
  accepted: boolean;
  note: string;
}

export interface CountLine { ingredientId: string; expected: number; counted: number }
export interface InventoryCount { id: string; date: string; outlet: Outlet; lines: CountLine[]; varianceValue: number }

export interface InvoiceRecord { id: string; number: string; date: string; supplier: string; lines: number; total: number; source: "xml" | "foto" }

export interface OutletConfig { id: Outlet; label: string; enabled: boolean }

export interface Settings {
  businessName: string;
  oib: string;
  objectType: string;
  address: string;
  outletCode: string;
  targetFoodCost: number;
  outlets: OutletConfig[];
  plan: PlanId;
  billing: BillingInterval;
}

export interface AppState {
  schema: 2;
  kind: WorkspaceKind;
  settings: Settings;
  ingredients: Ingredient[];
  dishes: Dish[];
  breakfast: Breakfast;
  waste: WasteEntry[];
  banquets: Banquet[];
  devices: TempDevice[];
  tempLogs: TempLog[];
  deliveries: DeliveryCheck[];
  counts: InventoryCount[];
  invoices: InvoiceRecord[];
}
