import type { Ingredient, Outlet, PricePoint } from "../lib/types";
import { CATALOG } from "./catalog";
import { daysAgoIso } from "../lib/format";

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function rng(seed: number) {
  let x = seed || 1;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return ((x >>> 0) % 10000) / 10000;
  };
}

/** Povijest cijena: 6 mjesečnih točaka, zadnje dvije su prethodna i trenutna cijena. */
export function makeHistory(id: string, price: number, prevPrice: number, supplier: string): PricePoint[] {
  const r = rng(hash(id));
  const pts: PricePoint[] = [];
  let p = prevPrice;
  const back: number[] = [];
  for (let i = 0; i < 4; i++) {
    p = p * (1 - (r() * 0.05 - 0.012));
    back.unshift(Math.round(p * 100) / 100);
  }
  const days = [152, 122, 92, 62, 34, 5];
  [...back, prevPrice, price].forEach((v, i) => pts.push({ date: daysAgoIso(days[i]), price: v, supplier }));
  return pts;
}

export type StockSpec = Partial<Record<Outlet, number>>;

export function ingredientsFor(spec: Record<string, { stock?: StockSpec; min?: number }>): Ingredient[] {
  return CATALOG.filter(([id]) => id in spec).map(([id, name, category, unit, price, prevPrice, supplier, allergens]) => ({
    id,
    name,
    category,
    unit,
    price,
    prevPrice,
    supplier,
    allergens: [...allergens],
    updatedAt: daysAgoIso(5),
    history: makeHistory(id, price, prevPrice, supplier),
    stock: { ...(spec[id].stock ?? {}) },
    minStock: spec[id].min ?? 0,
  }));
}

/** Generator UBL 2.1 XML eRačuna za simulaciju. */
export function ublXml(o: { number: string; date: string; supplier: string; vatId: string; lines: [name: string, qty: number, unitCode: string, price: number, baseQty?: number][] }): string {
  const lines = o.lines
    .map(([name, qty, unitCode, price, baseQty], i) => {
      const total = ((qty / (baseQty ?? 1)) * price).toFixed(2);
      return `  <cac:InvoiceLine>
    <cbc:ID>${i + 1}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="${unitCode}">${qty}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">${total}</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>${name}</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">${price.toFixed(2)}</cbc:PriceAmount>${baseQty ? `<cbc:BaseQuantity unitCode="${unitCode}">${baseQty}</cbc:BaseQuantity>` : ""}</cac:Price>
  </cac:InvoiceLine>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Fiktivni eRačun za simulaciju (Horevio) -->
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID>
  <cbc:ID>${o.number}</cbc:ID>
  <cbc:IssueDate>${o.date}</cbc:IssueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${o.supplier}</cbc:Name></cac:PartyName>
      <cac:PartyTaxScheme><cbc:CompanyID>${o.vatId}</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
      <cac:PartyLegalEntity><cbc:RegistrationName>${o.supplier}</cbc:RegistrationName></cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
${lines}
</Invoice>
`;
}
