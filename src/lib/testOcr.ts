import type { ParsedInvoice } from "./ubl";
import type { Unit } from "./types";

export interface OcrSourceItem { name: string; unit: Unit; price: number; supplier?: string }

const QTY: Record<Unit, number> = { kg: 5, l: 6, kom: 12 };
const CODE: Record<Unit, string> = { kg: "KGM", l: "LTR", kom: "H87" };
const FALLBACK: OcrSourceItem[] = [
  { name: "Rajčica", unit: "kg", price: 2.8 },
  { name: "Limun", unit: "kg", price: 2.3 },
  { name: "Maslinovo ulje", unit: "l", price: 9.4 },
];

/**
 * Testni OCR prikaz (kad nema servisa /api/ocr-invoice, npr. na GitHub Pages):
 * složi račun od do pet postojećih namirnica s cijenom višom za 7 %, da se cijeli tijek
 * učitaj → pregledaj → poveži → primijeni može isprobati. Ne čita sadržaj fotografije.
 */
export function testOcrInvoice(items: OcrSourceItem[], date: string, seed = 0): ParsedInvoice {
  const pool = items.filter((i) => i.price > 0 && i.name.trim());
  const src = pool.length ? pool : FALLBACK;
  const start = src.length > 5 ? seed % (src.length - 4) : 0;
  const picked = src.slice(start, start + 5);
  const lines = picked.map((i) => {
    const unitPrice = Math.round(i.price * 1.07 * 100) / 100;
    const quantity = QTY[i.unit] ?? 1;
    return { name: i.name, quantity, unit: i.unit, unitCode: CODE[i.unit] ?? "H87", unitPrice, lineTotal: Math.round(unitPrice * quantity * 100) / 100 };
  });
  const supplier = picked.find((i) => i.supplier)?.supplier || "Dobavljač s fotografije";
  return { supplier, number: "TEST-OCR-" + String(1000 + (seed % 9000)), date, currency: "EUR", lines };
}
