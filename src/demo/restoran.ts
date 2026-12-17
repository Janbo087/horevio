import type { AppState } from "../lib/types";
import { defaultOutlets } from "../lib/constants";
import { daysAgoIso } from "../lib/format";
import { ingredientsFor, ublXml } from "./build";
import { dish } from "./dish";
import { SUP } from "./catalog";

/** SIMULACIJA: Bistro Vala je fiktivni restoran. Svi podaci su izmišljeni. */
export function restoranDemo(): AppState {
  const R = (r: number, b = 0) => ({ restoran: r, ...(b ? { bar: b } : {}) });
  const ingredients = ingredientsFor({
    brancin: { stock: R(6), min: 5 }, orada: { stock: R(4), min: 3 }, hobotnica: { stock: R(2.5), min: 4 }, lignje: { stock: R(7), min: 5 },
    skampi: { stock: R(1.8), min: 2 }, dagnje: { stock: R(8), min: 5 }, rajcica: { stock: R(9), min: 6 }, blitva: { stock: R(3), min: 2 },
    krumpir: { stock: R(25), min: 15 }, luk: { stock: R(6), min: 3 }, cesnjak: { stock: R(1.2), min: 0.5 }, persin: { stock: R(12), min: 6 },
    limun: { stock: R(3, 2), min: 3 }, tikvica: { stock: R(4), min: 2 }, rikola: { stock: R(0.6), min: 0.8 }, masline: { stock: R(2.5), min: 1 },
    fuzi: { stock: R(6), min: 4 }, riza: { stock: R(10), min: 5 }, brasno: { stock: R(15), min: 10 }, mrvice: { stock: R(2), min: 1 },
    ulje: { stock: R(14), min: 10 }, secer: { stock: R(5, 3), min: 4 }, cokolada: { stock: R(2), min: 1 }, maslac: { stock: R(4), min: 3 },
    vrhnje: { stock: R(6), min: 4 }, parmezan: { stock: R(1.5), min: 1 }, mascarpone: { stock: R(1.2), min: 2 }, mlijeko: { stock: R(4, 10), min: 8 },
    jaja: { stock: R(90), min: 60 }, prsut: { stock: R(2.4), min: 2 }, junetina: { stock: R(3), min: 2 }, kruh: { stock: R(20), min: 15 },
    savoiardi: { stock: R(1.5), min: 1 }, kava: { stock: R(0, 4), min: 3 }, vino: { stock: R(10, 30), min: 25 }, pivo: { stock: R(0, 96), min: 48 },
    mineralna: { stock: R(0, 60), min: 48 }, sok: { stock: R(0, 12), min: 8 },
  });

  const dishes = [
    dish("salata-hob", "Salata od hobotnice", "restoran", "Predjela", 15, 14, 13, 150, [["hobotnica", 0.12, 55], ["krumpir", 0.08, 85], ["luk", 0.02, 90], ["ulje", 0.02, 100], ["persin", 0.1, 100], ["masline", 0.015, 100]], "Hobotnicu kuhati 45 min, ohladiti, narezati. Krumpir kuhati u kockama. Začiniti uljem, lukom i peršinom."),
    dish("prsut", "Pršut i masline", "restoran", "Predjela", 13, 12, 13, 120, [["prsut", 0.08, 95], ["masline", 0.04, 100], ["kruh", 0.25, 100]]),
    dish("juha", "Krem juha od rajčice", "restoran", "Juhe", 6.5, 6, 13, 60, [["rajcica", 0.3, 90], ["ulje", 0.01, 100], ["luk", 0.03, 90], ["vrhnje", 0.03, 100]]),
    dish("crni", "Crni rižoto", "restoran", "Rižoti i tjestenine", 17, 16, 13, 260, [["lignje", 0.12, 75], ["riza", 0.09, 100], ["ulje", 0.02, 100], ["luk", 0.03, 90], ["vino", 0.03, 100]], "Lignje očistiti, sačuvati crnilo. Rižu tostirati na luku, podliti vinom i temeljcem 18 min."),
    dish("fuzi", "Fuži sa škampima", "restoran", "Rižoti i tjestenine", 19, 18, 13, 180, [["skampi", 0.08, 50], ["fuzi", 0.12, 100], ["rajcica", 0.1, 90], ["ulje", 0.02, 100], ["vino", 0.03, 100], ["cesnjak", 0.005, 85]]),
    dish("brancin", "Brancin s blitvom", "restoran", "Glavna jela", 24, 22, 13, 210, [["brancin", 0.22, 60], ["blitva", 0.15, 80], ["krumpir", 0.15, 85], ["ulje", 0.03, 100], ["limun", 0.03, 100]]),
    dish("orada", "Orada s povrćem", "restoran", "Glavna jela", 22, 22, 13, 70, [["orada", 0.2, 55], ["tikvica", 0.1, 90], ["ulje", 0.02, 100], ["limun", 0.03, 100]]),
    dish("hob-krumpir", "Hobotnica s krumpirom", "restoran", "Glavna jela", 22, 21, 13, 95, [["hobotnica", 0.22, 55], ["krumpir", 0.2, 85], ["ulje", 0.03, 100], ["cesnjak", 0.01, 85], ["persin", 0.1, 100]]),
    dish("lignje", "Pržene lignje", "restoran", "Glavna jela", 16, 16, 13, 240, [["lignje", 0.22, 75], ["brasno", 0.04, 100], ["ulje", 0.06, 100], ["limun", 0.03, 100], ["krumpir", 0.15, 85]]),
    dish("dagnje", "Dagnje na buzaru", "restoran", "Glavna jela", 14, 13, 13, 160, [["dagnje", 0.5, 80], ["vino", 0.05, 100], ["cesnjak", 0.01, 85], ["persin", 0.2, 100], ["mrvice", 0.02, 100], ["ulje", 0.02, 100]]),
    dish("biftek", "Biftek s rikolom", "restoran", "Glavna jela", 29, 27, 13, 45, [["junetina", 0.2, 90], ["rikola", 0.04, 90], ["parmezan", 0.02, 100], ["ulje", 0.02, 100]]),
    dish("tiramisu", "Tiramisu", "restoran", "Deserti", 7, 6.5, 13, 190, [["mascarpone", 0.08, 100], ["savoiardi", 0.05, 100], ["kava", 0.007, 100], ["jaja", 1, 100], ["secer", 0.03, 100], ["cokolada", 0.01, 100]]),
    dish("fondant", "Čokoladni fondant", "restoran", "Deserti", 8, 8, 13, 55, [["cokolada", 0.06, 100], ["maslac", 0.04, 100], ["jaja", 1.5, 100], ["secer", 0.04, 100], ["brasno", 0.02, 100]]),
    dish("espresso", "Espresso", "bar", "Topli napitci", 1.8, 1.6, 25, 1450, [["kava", 0.008, 100]]),
    dish("bijela", "Kava s mlijekom", "bar", "Topli napitci", 2.2, 2, 25, 980, [["kava", 0.008, 100], ["mlijeko", 0.08, 100]]),
    dish("vino-01", "Bijelo vino 0,1 l", "bar", "Vino", 3, 3, 25, 620, [["vino", 0.1, 100]]),
    dish("pivo", "Pivo 0,33 l", "bar", "Pivo", 4, 3.8, 25, 540, [["pivo", 1, 100]]),
    dish("limunada", "Limunada", "bar", "Bezalkoholna pića", 3.5, 3.5, 25, 260, [["limun", 0.08, 90], ["secer", 0.03, 100], ["mineralna", 0.5, 100]]),
    dish("sok", "Prirodni sok od naranče", "bar", "Bezalkoholna pića", 3.5, 3.2, 25, 180, [["sok", 0.2, 100]]),
  ];

  return {
    schema: 2,
    kind: "demo-restoran",
    settings: {
      businessName: "Bistro Vala (fiktivno)",
      oib: "00000000001",
      objectType: "Restoran",
      address: "Obala 12, Primorje",
      outletCode: "PM1",
      targetFoodCost: 30,
      outlets: defaultOutlets(["restoran", "bar"]),
      plan: "restoran",
      billing: "monthly",
    },
    ingredients,
    dishes,
    breakfast: { guests: 0, budgetPerGuest: 4.5, items: [] },
    waste: [
      { id: "w1", date: daysAgoIso(9), outlet: "restoran", ingredientId: "brancin", qty: 0.8, reason: "istek", cost: 11.92 },
      { id: "w2", date: daysAgoIso(8), outlet: "restoran", ingredientId: "rajcica", qty: 1.5, reason: "priprema", cost: 3.9 },
      { id: "w3", date: daysAgoIso(6), outlet: "bar", ingredientId: "mlijeko", qty: 2, reason: "ostecenje", cost: 2.1 },
      { id: "w4", date: daysAgoIso(5), outlet: "restoran", ingredientId: "lignje", qty: 0.6, reason: "povrat", cost: 7.44 },
      { id: "w5", date: daysAgoIso(4), outlet: "restoran", ingredientId: "rikola", qty: 0.3, reason: "istek", cost: 2.85 },
      { id: "w6", date: daysAgoIso(3), outlet: "restoran", ingredientId: "kruh", qty: 6, reason: "istek", cost: 7.8 },
      { id: "w7", date: daysAgoIso(2), outlet: "bar", ingredientId: "limun", qty: 0.5, reason: "priprema", cost: 1.15 },
      { id: "w8", date: daysAgoIso(1), outlet: "restoran", ingredientId: "dagnje", qty: 1.2, reason: "ostecenje", cost: 5.04 },
    ],
    banquets: [
      {
        id: "b1", name: "Obiteljsko slavlje, 40 osoba", date: daysAgoIso(-12), guests: 40, vat: 13, pricePerPerson: 38, extraCostPerPerson: 4.5,
        items: [{ dishId: "prsut", qtyPerGuest: 0.5 }, { dishId: "crni", qtyPerGuest: 0.5 }, { dishId: "brancin", qtyPerGuest: 1 }, { dishId: "tiramisu", qtyPerGuest: 1 }],
        note: "Uključeno: posluživanje 4 sata, dekoracija stolova.",
      },
    ],
    devices: [
      { id: "h1", name: "Hladnjača meso", min: 0, max: 4 },
      { id: "h2", name: "Hladnjak riba", min: 0, max: 2 },
      { id: "h3", name: "Zamrzivač", min: -25, max: -18 },
      { id: "h4", name: "Hladnjak bar", min: 2, max: 8 },
    ],
    tempLogs: [
      ...[2, 1].flatMap((d) => [
        { id: `t${d}a`, date: daysAgoIso(d), time: "08:10", deviceId: "h1", temp: 2.8, note: "" },
        { id: `t${d}b`, date: daysAgoIso(d), time: "08:12", deviceId: "h2", temp: d === 1 ? 3.4 : 1.1, note: d === 1 ? "Vrata ostala otvorena tijekom dostave; riba premještena." : "" },
        { id: `t${d}c`, date: daysAgoIso(d), time: "08:14", deviceId: "h3", temp: -19.5, note: "" },
        { id: `t${d}d`, date: daysAgoIso(d), time: "08:16", deviceId: "h4", temp: 5.2, note: "" },
      ]),
      { id: "t0a", date: daysAgoIso(0), time: "08:05", deviceId: "h1", temp: 3.1, note: "" },
      { id: "t0b", date: daysAgoIso(0), time: "08:07", deviceId: "h2", temp: 1.4, note: "" },
    ],
    deliveries: [
      { id: "dl1", date: daysAgoIso(2), supplier: SUP.riba, product: "Brancin, lignje", temp: 1.8, maxTemp: 2, packagingOk: true, accepted: true, note: "" },
      { id: "dl2", date: daysAgoIso(1), supplier: SUP.mljekara, product: "Maslac, vrhnje", temp: 6.5, maxTemp: 4, packagingOk: true, accepted: false, note: "Vraćeno dobavljaču, previsoka temperatura." },
      { id: "dl3", date: daysAgoIso(0), supplier: SUP.meso, product: "Junetina", temp: 2.9, maxTemp: 4, packagingOk: true, accepted: true, note: "" },
    ],
    counts: [
      {
        id: "c1", date: daysAgoIso(7), outlet: "restoran", varianceValue: -18.05,
        lines: [
          { ingredientId: "ulje", expected: 16, counted: 15, },
          { ingredientId: "parmezan", expected: 1.8, counted: 1.5 },
          { ingredientId: "brancin", expected: 6, counted: 6 },
          { ingredientId: "vino", expected: 12, counted: 12.4 },
        ],
      },
    ],
    invoices: [
      { id: "inv1", number: "RP-2026-1180", date: daysAgoIso(5), supplier: SUP.riba, lines: 6, total: 412.6, source: "xml" },
      { id: "inv2", number: "ZK-88412", date: daysAgoIso(4), supplier: SUP.trznica, lines: 9, total: 96.4, source: "foto" },
      { id: "inv3", number: "ML-26-5521", date: daysAgoIso(3), supplier: SUP.mljekara, lines: 5, total: 138.2, source: "xml" },
    ],
  };
}

/** Fiktivni eRačun za scenarij „poskupljenje uživo”: hobotnica +18 %. */
export const restoranInvoiceXml = () =>
  ublXml({
    number: "RP-2026-1244",
    date: daysAgoIso(0),
    supplier: SUP.riba,
    vatId: "HR00000000011",
    lines: [
      ["Hobotnica", 8, "KGM", 16.8],
      ["Lignje", 6, "KGM", 12.4],
      ["Brancin", 5, "KGM", 15.2],
      ["Škampi", 2000, "GRM", 28, 1000],
      ["Dagnje", 10, "KGM", 4.2],
    ],
  });
