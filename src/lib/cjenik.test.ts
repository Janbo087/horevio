// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { buildCsv, buildXml, cjenikFileName } from "./cjenik";
import type { Dish, Settings } from "./types";
import { defaultOutlets } from "./constants";

const dishes: Dish[] = [
  { id: "1", name: "Juha; dana", outlet: "restoran", category: "", price: 6, basePrice: 5.5, vat: 13, lines: [], sales: 0 },
  { id: "2", name: "Riba & krumpir", outlet: "restoran", category: "", price: 24.9, basePrice: 24.9, vat: 13, lines: [], sales: 0 },
];
const s: Settings = { businessName: "Test", oib: "12345678901", objectType: "Restoran", address: "Obala 5, Grad", outletCode: "PM1", targetFoodCost: 30, outlets: defaultOutlets(), plan: "free", billing: "monthly" };

describe("cjenik NN 132/2026", () => {
  it("CSV: UTF-8 BOM, točka-zarez, aktualna i bazna cijena", () => {
    const csv = buildCsv(dishes);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const rows = csv.slice(1).trim().split("\r\n");
    expect(rows[0]).toBe("Naziv usluge;Aktualna cijena (EUR);Posebni oblik prodaje;Bazna cijena (EUR)");
    expect(rows[1]).toBe('"Juha; dana";6,00;;5,50');
    expect(rows[2]).toBe("Riba & krumpir;24,90;;24,90");
  });
  it("XML je ispravan i sadrži sve stavke", () => {
    const xml = buildXml(dishes, s, new Date("2026-12-17T10:00:00Z"));
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    expect(doc.getElementsByTagName("parsererror")).toHaveLength(0);
    const items = doc.getElementsByTagName("usluga");
    expect(items).toHaveLength(2);
    expect(items[1].getElementsByTagName("naziv")[0].textContent).toBe("Riba & krumpir");
    expect(items[0].getElementsByTagName("baznaCijena")[0].textContent).toBe("5.50");
    expect(doc.documentElement.getAttribute("oib")).toBe("12345678901");
  });
  it("naziv datoteke", () => {
    const at = new Date(2026, 11, 17, 9, 5);
    expect(cjenikFileName(s, "restoran", 3, at, "csv")).toBe("12345678901_RESTORAN_OBALA_5_GRAD_PM1_CJENIK_USLUGA_3_20261217_0905.csv");
    expect(cjenikFileName(s, "all", 1, at, "xml")).toContain("ZA_SVA_PRODAJNA_MJESTA");
  });
});
