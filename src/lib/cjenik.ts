import type { Dish, Outlet, Settings } from "./types";

const money = (n: number) => n.toFixed(2).replace(".", ",");
const csvCell = (s: string) => (/[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const xmlEsc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const CSV_HEADER = ["Naziv usluge", "Aktualna cijena (EUR)", "Posebni oblik prodaje", "Bazna cijena (EUR)"];

/** CSV cjenik: UTF-8 s BOM-om, stupci odvojeni točkom-zarezom. */
export function buildCsv(dishes: Dish[]): string {
  const rows = [CSV_HEADER.join(";")];
  for (const d of dishes) rows.push([csvCell(d.name), money(d.price), "", money(d.basePrice)].join(";"));
  return "\uFEFF" + rows.join("\r\n") + "\r\n";
}

export function buildXml(dishes: Dish[], s: Settings, publishedAt: Date): string {
  const items = dishes
    .map(
      (d) => `  <usluga>
    <naziv>${xmlEsc(d.name)}</naziv>
    <aktualnaCijena valuta="EUR">${d.price.toFixed(2)}</aktualnaCijena>
    <posebniOblikProdaje></posebniOblikProdaje>
    <baznaCijena valuta="EUR">${d.basePrice.toFixed(2)}</baznaCijena>
  </usluga>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<cjenik oib="${xmlEsc(s.oib)}" prodajnoMjesto="${xmlEsc(s.businessName)}" adresa="${xmlEsc(s.address)}" datumObjave="${publishedAt.toISOString()}">
${items}
</cjenik>
`;
}

const slug = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").toUpperCase();
const pad = (x: number) => String(x).padStart(2, "0");

/** Naziv datoteke: OIB_VRSTA_ADRESA_OZNAKA-PM_CJENIK_BROJ_GGGGMMDD_SSMM. */
export function cjenikFileName(s: Settings, outlet: Outlet | "all", seq: number, at: Date, ext: "csv" | "xml"): string {
  const pm = outlet === "all" ? "ZA_SVA_PRODAJNA_MJESTA" : slug(s.outletCode || outlet);
  const stamp = `${at.getFullYear()}${pad(at.getMonth() + 1)}${pad(at.getDate())}_${pad(at.getHours())}${pad(at.getMinutes())}`;
  return [s.oib || "OIB", slug(s.objectType || "OBJEKT"), slug(s.address || "ADRESA"), pm, "CJENIK_USLUGA", String(seq), stamp].join("_") + "." + ext;
}
