// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { matchIngredient, normalizeOcrInvoice, parseUblInvoice, InvoiceParseError } from "./ubl";
import { ublXml } from "../demo/build";

const XML = ublXml({
  number: "TEST-1",
  date: "2026-12-16",
  supplier: "Dobavljač Test d.o.o.",
  vatId: "HR00000000099",
  lines: [["Brancin", 6, "KGM", 15.5], ["Maslinovo ulje", 5, "LTR", 10.4], ["Kapari", 500, "GRM", 18, 1000], ["Jaja", 60, "H87", 0.3]],
});

describe("UBL 2.1 eRačun", () => {
  const inv = parseUblInvoice(XML);
  it("čita zaglavlje", () => {
    expect(inv.supplier).toBe("Dobavljač Test d.o.o.");
    expect(inv.number).toBe("TEST-1");
    expect(inv.date).toBe("2026-12-16");
    expect(inv.supplierVat).toBe("HR00000000099");
    expect(inv.lines).toHaveLength(4);
  });
  it("čita stavke, jedinice i cijene", () => {
    expect(inv.lines[0]).toMatchObject({ name: "Brancin", quantity: 6, unit: "kg", unitPrice: 15.5, lineTotal: 93 });
    expect(inv.lines[1]).toMatchObject({ name: "Maslinovo ulje", unit: "l", unitPrice: 10.4 });
    expect(inv.lines[3]).toMatchObject({ name: "Jaja", unit: "kom", quantity: 60, unitPrice: 0.3 });
  });
  it("pretvara grame u kg uz BaseQuantity", () => {
    expect(inv.lines[2].unit).toBe("kg");
    expect(inv.lines[2].quantity).toBeCloseTo(0.5);
    expect(inv.lines[2].unitPrice).toBeCloseTo(18);
  });
  it("radi s prefiksima imenskih prostora na korijenu i s odobrenjem (CreditNote)", () => {
    const x = XML.replace("<Invoice xmlns=", "<inv:Invoice xmlns:inv=").replace("</Invoice>", "</inv:Invoice>");
    expect(parseUblInvoice(x).lines).toHaveLength(4);
    const cn = XML.replace(/Invoice xmlns=/, "CreditNote xmlns=").replace("Invoice-2", "CreditNote-2").replace("</Invoice>", "</CreditNote>").replace(/InvoiceLine/g, "CreditNoteLine").replace(/InvoicedQuantity/g, "CreditedQuantity");
    expect(parseUblInvoice(cn).lines[0].quantity).toBe(6);
  });
  it("odbija dokument koji nije eRačun", () => {
    expect(() => parseUblInvoice("<Order/>")).toThrow(InvoiceParseError);
    expect(() => parseUblInvoice("nije xml")).toThrow(InvoiceParseError);
  });
  it("povezuje stavku s namirnicom bez obzira na dijakritike", () => {
    const list = [{ id: "a", name: "Rajcica" }, { id: "b", name: "Maslinovo ulje" }];
    expect(matchIngredient("Rajčica", list)?.id).toBe("a");
    expect(matchIngredient("Maslinovo ulje ekstra djevičansko 1 l", list)?.id).toBe("b");
    expect(matchIngredient("Kapari", list)).toBeUndefined();
  });
  it("normalizira odgovor OCR servisa", () => {
    const r = normalizeOcrInvoice({ supplier: "X", date: "2026-12-01", lines: [{ name: "Limun", quantity: "5", unit: "kg", unitPrice: 2.4 }, { name: "", unitPrice: 1 }, { name: "Bez cijene" }] });
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0]).toMatchObject({ name: "Limun", quantity: 5, unit: "kg", unitPrice: 2.4, lineTotal: 12 });
    expect(() => normalizeOcrInvoice({ lines: [] })).toThrow(InvoiceParseError);
  });
});
