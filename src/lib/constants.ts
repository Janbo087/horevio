import type { AllergenId, Outlet, OutletConfig, PlanId, Unit, WasteReason } from "./types";

export const ALLERGENS: { id: AllergenId; label: string; short: string }[] = [
  { id: "gluten", label: "Žitarice s glutenom", short: "Gluten" },
  { id: "rakovi", label: "Rakovi", short: "Rakovi" },
  { id: "jaja", label: "Jaja", short: "Jaja" },
  { id: "riba", label: "Riba", short: "Riba" },
  { id: "kikiriki", label: "Kikiriki", short: "Kikiriki" },
  { id: "soja", label: "Soja", short: "Soja" },
  { id: "mlijeko", label: "Mlijeko i laktoza", short: "Mlijeko" },
  { id: "orasasti", label: "Orašasti plodovi", short: "Orašasti" },
  { id: "celer", label: "Celer", short: "Celer" },
  { id: "gorusica", label: "Gorušica", short: "Gorušica" },
  { id: "sezam", label: "Sjeme sezama", short: "Sezam" },
  { id: "sulfiti", label: "Sumporni dioksid i sulfiti", short: "Sulfiti" },
  { id: "lupina", label: "Lupina", short: "Lupina" },
  { id: "mekusci", label: "Mekušci", short: "Mekušci" },
];
export const ALLERGEN_LABEL = Object.fromEntries(ALLERGENS.map((a) => [a.id, a.short])) as Record<AllergenId, string>;
export const ALLERGEN_NO = Object.fromEntries(ALLERGENS.map((a, i) => [a.id, i + 1])) as Record<AllergenId, number>;

export const OUTLETS: { id: Outlet; label: string }[] = [
  { id: "restoran", label: "Restoran" },
  { id: "bar", label: "Bar" },
  { id: "dorucak", label: "Doručak" },
  { id: "room", label: "Room service" },
];
export const OUTLET_LABEL = Object.fromEntries(OUTLETS.map((o) => [o.id, o.label])) as Record<Outlet, string>;

export const UNITS: Unit[] = ["kg", "l", "kom"];

export const WASTE_REASONS: { id: WasteReason; label: string }[] = [
  { id: "priprema", label: "Priprema" },
  { id: "istek", label: "Istek roka" },
  { id: "povrat", label: "Povrat" },
  { id: "ostecenje", label: "Oštećenje" },
];
export const WASTE_LABEL = Object.fromEntries(WASTE_REASONS.map((w) => [w.id, w.label])) as Record<WasteReason, string>;

export const FC_GREEN = 28;
export const FC_AMBER = 35;

export const defaultOutlets = (enabled: Outlet[] = ["restoran", "bar"], labels: Partial<Record<Outlet, string>> = {}): OutletConfig[] =>
  OUTLETS.map((o) => ({ id: o.id, label: labels[o.id] ?? o.label, enabled: enabled.includes(o.id) }));

export const PLANS: { id: PlanId; name: string; monthly: number; yearly: number; tagline: string; features: string[] }[] = [
  { id: "free", name: "Besplatno", monthly: 0, yearly: 0, tagline: "Za početak, bez kartice i bez roka", features: ["1 prodajno mjesto", "Do 25 normativa", "Uvoz eRačuna (XML)", "Alergeni i CSV/XML cjenik", "HACCP temperature"] },
  { id: "restoran", name: "Restoran", monthly: 9.9, yearly: 99, tagline: "Za restoran, bistro ili konobu", features: ["Neograničeno normativa", "Do 2 prodajna mjesta", "Račun s fotografije", "Zarada i prodaja po jelu i „Što ako?”", "Skladište i inventura", "Isti podaci na mobitelu i računalu"] },
  { id: "hotel", name: "Hotel / više prodajnih mjesta", monthly: 24.9, yearly: 249, tagline: "Restoran, bar, doručak i room service u jednom", features: ["Sve iz paketa Restoran", "Do 4 prodajna mjesta", "Trošak doručka po gostu", "Banketi i grupe", "Cjenik po prodajnom mjestu"] },
];
