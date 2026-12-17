// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { matchIngredient, parseUblInvoice, InvoiceParseError } from "./ubl";
import { SAMPLE_INVOICE_XML } from "./sample";

describe("UBL 2.1 eRačun", () => {
  const inv = parseUblInvoice(SAMPLE_INVOICE_XML);
  it("čita zaglavlje", () => {
    expect(inv.supplier).toBe("Primjer Dobavljač d.o.o.");
    expect(inv.number).toBe("PRIMJER-2026-0412");
    expect(inv.date).toBe("2026-12-16");
    expect(inv.supplierVat).toBe("HR00000000000");
    expect(inv.lines).toHaveLength(5);
  });
  it("čita stavke, jedinice i cijene", () => {
    expect(inv.lines[0]).toMatchObject({ name: "Brancin", quantity: 6, unit: "kg", unitPrice: 15.5 });
    expect(inv.lines[2]).toMatchObject({ name: "Maslinovo ulje", unit: "l", unitPrice: 10.4 });
    expect(inv.lines[4]).toMatchObject({ name: "Jaja", unit: "kom", quantity: 60, unitPrice: 0.3 });
  });
  it("pretvara grame u kg uz BaseQuantity", () => {
    const k = inv.lines[3];
    expect(k.unit).toBe("kg");
    expect(k.quantity).toBeCloseTo(0.5);
    expect(k.unitPrice).toBeCloseTo(18);
  });
  it("radi i s prefiksima imenskih prostora na korijenu", () => {
    const x = SAMPLE_INVOICE_XML.replace("<Invoice xmlns=", "<inv:Invoice xmlns:inv=").replace("</Invoice>", "</inv:Invoice>");
    expect(parseUblInvoice(x).lines).toHaveLength(5);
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
});
