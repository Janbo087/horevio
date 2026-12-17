import type { Unit } from "./types";

export interface InvoiceLine {
  name: string;
  quantity: number;
  unit: Unit;
  unitCode: string;
  /** Cijena po jedinici (kg / l / kom), bez PDV-a. */
  unitPrice: number;
  lineTotal: number;
}
export interface ParsedInvoice {
  supplier: string;
  supplierVat?: string;
  number: string;
  date: string;
  currency: string;
  lines: InvoiceLine[];
}

export class InvoiceParseError extends Error {}

const kids = (el: Element, local: string) => Array.from(el.children).filter((c) => c.localName === local);
const kid = (el: Element | undefined, local: string) => (el ? kids(el, local)[0] : undefined);
const path = (el: Element | undefined, ...locals: string[]) => locals.reduce<Element | undefined>((e, l) => kid(e, l), el);
const txt = (el?: Element) => el?.textContent?.trim() ?? "";
const n = (s: string) => {
  const v = parseFloat(s.replace(",", "."));
  return Number.isFinite(v) ? v : 0;
};

/** UN/ECE Rec 20 kod → jedinica i faktor pretvorbe količine. */
export function mapUnitCode(code: string): { unit: Unit; factor: number } {
  switch (code.toUpperCase()) {
    case "KGM": return { unit: "kg", factor: 1 };
    case "GRM": return { unit: "kg", factor: 0.001 };
    case "LTR": return { unit: "l", factor: 1 };
    case "MLT": return { unit: "l", factor: 0.001 };
    case "CLT": return { unit: "l", factor: 0.01 };
    default: return { unit: "kom", factor: 1 }; // H87, C62, EA, PCE, XPP, ...
  }
}

/**
 * Parser eRačuna (UBL 2.1 Invoice / CreditNote, HRN EN 16931).
 * Ne ovisi o prefiksima imenskih prostora – čita po lokalnim imenima elemenata.
 */
export function parseUblInvoice(xml: string, parser: DOMParser = new DOMParser()): ParsedInvoice {
  const doc = parser.parseFromString(xml, "application/xml");
  if (doc.getElementsByTagName("parsererror").length) throw new InvoiceParseError("XML nije ispravan.");
  const root = doc.documentElement;
  if (!root || !["Invoice", "CreditNote"].includes(root.localName)) {
    throw new InvoiceParseError("Datoteka nije UBL 2.1 eRačun (očekivan Invoice ili CreditNote).");
  }
  const party = path(root, "AccountingSupplierParty", "Party");
  const supplier =
    txt(path(party, "PartyName", "Name")) || txt(path(party, "PartyLegalEntity", "RegistrationName")) || "Nepoznat dobavljač";
  const supplierVat = txt(path(party, "PartyTaxScheme", "CompanyID")) || undefined;
  const lineTag = root.localName === "CreditNote" ? "CreditNoteLine" : "InvoiceLine";
  const qtyTag = root.localName === "CreditNote" ? "CreditedQuantity" : "InvoicedQuantity";

  const lines: InvoiceLine[] = kids(root, lineTag).map((ln) => {
    const qEl = kid(ln, qtyTag);
    const unitCode = qEl?.getAttribute("unitCode") ?? "H87";
    const { unit, factor } = mapUnitCode(unitCode);
    const rawQty = n(txt(qEl));
    const lineTotal = n(txt(kid(ln, "LineExtensionAmount")));
    const priceEl = kid(ln, "Price");
    const priceAmount = n(txt(kid(priceEl, "PriceAmount")));
    const baseQty = n(txt(kid(priceEl, "BaseQuantity"))) || 1;
    let pricePerRaw = priceEl ? priceAmount / baseQty : 0;
    if (!pricePerRaw && rawQty) pricePerRaw = lineTotal / rawQty;
    return {
      name: txt(path(ln, "Item", "Name")) || txt(path(ln, "Item", "Description")) || "Stavka",
      quantity: rawQty * factor,
      unit,
      unitCode,
      unitPrice: pricePerRaw / factor,
      lineTotal,
    };
  });
  if (!lines.length) throw new InvoiceParseError("eRačun nema stavki.");

  return {
    supplier,
    supplierVat,
    number: txt(kid(root, "ID")),
    date: txt(kid(root, "IssueDate")),
    currency: txt(kid(root, "DocumentCurrencyCode")) || "EUR",
    lines,
  };
}

export const normalizeName = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/** Pronađi postojeću namirnicu po nazivu (točno, pa djelomično podudaranje). */
export function matchIngredient<T extends { id: string; name: string }>(lineName: string, ingredients: T[]): T | undefined {
  const ln = normalizeName(lineName);
  const exact = ingredients.find((i) => normalizeName(i.name) === ln);
  if (exact) return exact;
  return ingredients.find((i) => {
    const iname = normalizeName(i.name);
    return iname.length > 2 && (ln.includes(iname) || iname.includes(ln));
  });
}

/** Provjera i čišćenje JSON-a koji vraća OCR servis (isti oblik kao ParsedInvoice). */
export function normalizeOcrInvoice(x: unknown): ParsedInvoice {
  const o = (x ?? {}) as Record<string, unknown>;
  const lines = Array.isArray(o.lines) ? o.lines : [];
  const units = ["kg", "l", "kom"];
  const out: InvoiceLine[] = lines
    .map((l) => {
      const r = (l ?? {}) as Record<string, unknown>;
      const quantity = Number(r.quantity) || 0;
      const unitPrice = Number(r.unitPrice) || 0;
      const unit = (units.includes(String(r.unit)) ? String(r.unit) : "kom") as Unit;
      return { name: String(r.name ?? "").trim(), quantity, unit, unitCode: unit === "kg" ? "KGM" : unit === "l" ? "LTR" : "H87", unitPrice, lineTotal: Number(r.lineTotal) || quantity * unitPrice };
    })
    .filter((l) => l.name && l.unitPrice > 0);
  if (!out.length) throw new InvoiceParseError("Na fotografiji nisu prepoznate stavke s cijenom.");
  return {
    supplier: String(o.supplier ?? "").trim() || "Nepoznat dobavljač",
    number: String(o.number ?? "").trim(),
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(o.date)) ? String(o.date) : "",
    currency: "EUR",
    lines: out,
  };
}
