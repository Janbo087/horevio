import type { AllergenId, Outlet, Unit, WasteReason } from "./types";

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
