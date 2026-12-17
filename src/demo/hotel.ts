import type { AppState } from "../lib/types";
import { defaultOutlets } from "../lib/constants";
import { daysAgoIso } from "../lib/format";
import { ingredientsFor, ublXml } from "./build";
import { dish } from "./dish";
import { SUP } from "./catalog";

/** SIMULACIJA: Hotel Vidikovac je fiktivni boutique hotel. Svi podaci su izmišljeni. */
export function hotelDemo(): AppState {
  const S = (restoran = 0, bar = 0, dorucak = 0, room = 0) =>
    Object.fromEntries(Object.entries({ restoran, bar, dorucak, room }).filter(([, v]) => v > 0));
  const ingredients = ingredientsFor({
    brancin: { stock: S(5), min: 4 }, losos: { stock: S(3, 0, 0, 1), min: 3 }, lignje: { stock: S(4), min: 3 }, skampi: { stock: S(1.5), min: 2 },
    rajcica: { stock: S(6, 0, 4, 2), min: 8 }, krumpir: { stock: S(20, 0, 5, 5), min: 20 }, luk: { stock: S(5), min: 3 }, cesnjak: { stock: S(1), min: 0.5 },
    limun: { stock: S(2, 3), min: 3 }, salata: { stock: S(2, 0, 0, 1.5), min: 2 }, krastavac: { stock: S(0, 0, 3), min: 2 }, avokado: { stock: S(0, 0, 18, 4), min: 20 },
    jabuka: { stock: S(0, 0, 8), min: 5 }, banana: { stock: S(0, 0, 6), min: 5 }, rikola: { stock: S(0.5), min: 0.5 },
    spageti: { stock: S(4, 0, 0, 3), min: 4 }, riza: { stock: S(6), min: 4 }, brasno: { stock: S(10, 0, 5), min: 10 }, muesli: { stock: S(0, 0, 4), min: 3 },
    ulje: { stock: S(12, 0, 3, 2), min: 10 }, secer: { stock: S(3, 4, 3), min: 6 }, med: { stock: S(0, 0, 3), min: 2 }, pekmez: { stock: S(0, 0, 220), min: 150 },
    maslac: { stock: S(3, 0, 5, 1), min: 6 }, vrhnje: { stock: S(4), min: 3 }, parmezan: { stock: S(1.2, 0, 0, 0.5), min: 1 }, gauda: { stock: S(0, 0, 4, 1), min: 3 },
    mlijeko: { stock: S(4, 12, 20), min: 25 }, jogurt: { stock: S(0, 0, 140), min: 100 }, jaja: { stock: S(60, 0, 300, 30), min: 300 },
    prsut: { stock: S(2, 0, 2), min: 2 }, sunka: { stock: S(0, 0, 3, 1), min: 2 }, slanina: { stock: S(0, 0, 3), min: 2 }, mljeveno: { stock: S(0, 0, 0, 4), min: 3 },
    piletina: { stock: S(4, 0, 0, 3), min: 4 }, kruh: { stock: S(15, 0, 30), min: 30 }, tost: { stock: S(0, 0, 4, 2), min: 3 }, kroasan: { stock: S(0, 0, 70), min: 70 },
    pecivo: { stock: S(0, 0, 0, 24), min: 12 }, kava: { stock: S(0, 3, 5), min: 5 }, caj: { stock: S(0, 100, 200), min: 150 },
    vino: { stock: S(10, 30), min: 25 }, pjenusac: { stock: S(0, 18), min: 12 }, aperitiv: { stock: S(0, 4), min: 3 },
    pivo: { stock: S(0, 120, 0, 24), min: 96 }, mineralna: { stock: S(0, 90, 0, 40), min: 80 }, sok: { stock: S(0, 10, 25), min: 25 },
  });

  const dishes = [
    dish("h-carpaccio", "Carpaccio od lososa", "restoran", "Predjela", 14, 13, 13, 90, [["losos", 0.08, 85], ["rikola", 0.02, 90], ["limun", 0.03, 100], ["ulje", 0.015, 100]]),
    dish("h-juha", "Riblja juha", "restoran", "Juhe", 7, 6.5, 13, 110, [["brancin", 0.06, 50], ["rajcica", 0.05, 90], ["luk", 0.03, 90], ["riza", 0.02, 100], ["ulje", 0.01, 100]]),
    dish("h-rizoto", "Rižoto sa škampima", "restoran", "Glavna jela", 22, 21, 13, 140, [["skampi", 0.09, 50], ["riza", 0.09, 100], ["maslac", 0.015, 100], ["vino", 0.04, 100], ["luk", 0.02, 90]]),
    dish("h-brancin", "Brancin, povrće s roštilja", "restoran", "Glavna jela", 26, 24, 13, 120, [["brancin", 0.22, 60], ["krumpir", 0.15, 85], ["ulje", 0.03, 100], ["limun", 0.03, 100]]),
    dish("h-lignje", "Lignje sa žara", "restoran", "Glavna jela", 19, 18, 13, 160, [["lignje", 0.22, 75], ["krumpir", 0.15, 85], ["ulje", 0.03, 100], ["cesnjak", 0.01, 85]]),
    dish("h-piletina", "Pileća prsa, pire", "restoran", "Glavna jela", 17, 16, 13, 85, [["piletina", 0.2, 90], ["krumpir", 0.2, 85], ["maslac", 0.02, 100], ["mlijeko", 0.05, 100]]),
    dish("h-spritz", "Aperitiv spritz", "bar", "Kokteli", 8, 7.5, 25, 420, [["aperitiv", 0.06, 100], ["pjenusac", 0.09, 100], ["mineralna", 0.1, 100], ["limun", 0.01, 100]]),
    dish("h-pjenusac", "Pjenušac 0,1 l", "bar", "Vino", 6, 5.5, 25, 260, [["pjenusac", 0.1, 100]]),
    dish("h-vino", "Bijelo vino 0,1 l", "bar", "Vino", 4, 4, 25, 380, [["vino", 0.1, 100]]),
    dish("h-espresso", "Espresso", "bar", "Topli napitci", 2.2, 2, 25, 900, [["kava", 0.008, 100]]),
    dish("h-cappuccino", "Cappuccino", "bar", "Topli napitci", 2.8, 2.6, 25, 640, [["kava", 0.008, 100], ["mlijeko", 0.12, 100]]),
    dish("h-pivo", "Pivo 0,33 l", "bar", "Pivo", 4.5, 4.5, 25, 300, [["pivo", 1, 100]]),
    dish("h-omlet", "Omlet po izboru", "dorucak", "À la carte", 8, 7.5, 13, 210, [["jaja", 3, 100], ["gauda", 0.03, 100], ["sunka", 0.04, 100], ["maslac", 0.01, 100]]),
    dish("h-avokado", "Tost s avokadom i jajem", "dorucak", "À la carte", 9.5, 9, 13, 160, [["tost", 0.06, 100], ["avokado", 1, 70], ["jaja", 1, 100], ["limun", 0.01, 100]]),
    dish("h-palacinke", "Palačinke s medom", "dorucak", "À la carte", 7, 7, 13, 95, [["brasno", 0.06, 100], ["mlijeko", 0.12, 100], ["jaja", 1, 100], ["med", 0.03, 100]]),
    dish("h-club", "Club sendvič", "room", "Sendviči", 15, 14, 13, 70, [["tost", 0.12, 100], ["piletina", 0.1, 90], ["slanina", 0.03, 100], ["salata", 0.03, 80], ["rajcica", 0.04, 90], ["jaja", 1, 100], ["krumpir", 0.15, 85]]),
    dish("h-burger", "Burger s pomfritom", "room", "Glavna jela", 18, 17, 13, 95, [["pecivo", 1, 100], ["mljeveno", 0.18, 95], ["gauda", 0.03, 100], ["rajcica", 0.04, 90], ["salata", 0.02, 80], ["krumpir", 0.25, 85], ["ulje", 0.05, 100]]),
    dish("h-pomodoro", "Špageti pomodoro", "room", "Tjestenine", 14, 13, 13, 60, [["spageti", 0.12, 100], ["rajcica", 0.2, 90], ["ulje", 0.02, 100], ["cesnjak", 0.005, 85], ["parmezan", 0.02, 100]]),
    dish("h-cezar", "Cezar salata s piletinom", "room", "Salate", 15, 14, 13, 55, [["salata", 0.15, 80], ["piletina", 0.12, 90], ["parmezan", 0.02, 100], ["tost", 0.03, 100], ["jaja", 1, 100]]),
  ];

  return {
    schema: 2,
    kind: "demo-hotel",
    settings: {
      businessName: "Hotel Vidikovac (fiktivno)",
      oib: "00000000002",
      objectType: "Hotel",
      address: "Put vidikovca 3, Primorje",
      outletCode: "PM1",
      targetFoodCost: 30,
      outlets: defaultOutlets(["restoran", "bar", "dorucak", "room"], { bar: "Lounge Bar" }),
      plan: "hotel",
      billing: "yearly",
    },
    ingredients,
    dishes,
    breakfast: {
      guests: 65,
      budgetPerGuest: 5.5,
      items: [
        { ingredientId: "jaja", qtyPerGuest: 1.8 },
        { ingredientId: "kroasan", qtyPerGuest: 0.9 },
        { ingredientId: "kruh", qtyPerGuest: 0.3 },
        { ingredientId: "maslac", qtyPerGuest: 0.02 },
        { ingredientId: "pekmez", qtyPerGuest: 1.2 },
        { ingredientId: "med", qtyPerGuest: 0.015 },
        { ingredientId: "jogurt", qtyPerGuest: 0.8 },
        { ingredientId: "muesli", qtyPerGuest: 0.04 },
        { ingredientId: "sunka", qtyPerGuest: 0.03 },
        { ingredientId: "gauda", qtyPerGuest: 0.03 },
        { ingredientId: "slanina", qtyPerGuest: 0.025 },
        { ingredientId: "rajcica", qtyPerGuest: 0.05 },
        { ingredientId: "krastavac", qtyPerGuest: 0.04 },
        { ingredientId: "jabuka", qtyPerGuest: 0.08 },
        { ingredientId: "banana", qtyPerGuest: 0.06 },
        { ingredientId: "sok", qtyPerGuest: 0.2 },
        { ingredientId: "kava", qtyPerGuest: 0.016 },
        { ingredientId: "mlijeko", qtyPerGuest: 0.1 },
        { ingredientId: "caj", qtyPerGuest: 0.4 },
      ],
    },
    waste: [
      { id: "hw1", date: daysAgoIso(6), outlet: "dorucak", ingredientId: "kroasan", qty: 14, reason: "istek", cost: 9.1 },
      { id: "hw2", date: daysAgoIso(5), outlet: "dorucak", ingredientId: "jogurt", qty: 9, reason: "istek", cost: 4.95 },
      { id: "hw3", date: daysAgoIso(4), outlet: "restoran", ingredientId: "losos", qty: 0.5, reason: "priprema", cost: 11.25 },
      { id: "hw4", date: daysAgoIso(3), outlet: "room", ingredientId: "krumpir", qty: 2, reason: "povrat", cost: 1.9 },
      { id: "hw5", date: daysAgoIso(2), outlet: "bar", ingredientId: "limun", qty: 0.8, reason: "priprema", cost: 1.84 },
      { id: "hw6", date: daysAgoIso(2), outlet: "dorucak", ingredientId: "jaja", qty: 22, reason: "istek", cost: 6.38 },
      { id: "hw7", date: daysAgoIso(1), outlet: "dorucak", ingredientId: "kruh", qty: 8, reason: "istek", cost: 10.4 },
      { id: "hw8", date: daysAgoIso(1), outlet: "restoran", ingredientId: "skampi", qty: 0.3, reason: "ostecenje", cost: 8.1 },
    ],
    banquets: [
      {
        id: "hb1", name: "Poslovna konferencija, ručak", date: daysAgoIso(-9), guests: 80, vat: 13, pricePerPerson: 32, extraCostPerPerson: 3.5,
        items: [{ dishId: "h-juha", qtyPerGuest: 1 }, { dishId: "h-piletina", qtyPerGuest: 1 }, { dishId: "h-palacinke", qtyPerGuest: 1 }],
        note: "Coffee break nije uključen.",
      },
      {
        id: "hb2", name: "Vjenčanje, 120 uzvanika", date: daysAgoIso(-40), guests: 120, vat: 13, pricePerPerson: 65, extraCostPerPerson: 9,
        items: [{ dishId: "h-carpaccio", qtyPerGuest: 1 }, { dishId: "h-rizoto", qtyPerGuest: 0.5 }, { dishId: "h-brancin", qtyPerGuest: 1 }, { dishId: "h-spritz", qtyPerGuest: 1 }, { dishId: "h-vino", qtyPerGuest: 3 }],
        note: "Dekoracija i glazba po dogovoru.",
      },
    ],
    devices: [
      { id: "d1", name: "Hladnjača kuhinja", min: 0, max: 4 },
      { id: "d2", name: "Hladnjak riba", min: 0, max: 2 },
      { id: "d3", name: "Zamrzivač", min: -25, max: -18 },
      { id: "d4", name: "Vitrina doručak", min: 0, max: 5 },
      { id: "d5", name: "Hladnjak Lounge Bar", min: 2, max: 8 },
    ],
    tempLogs: [
      ...[2, 1].flatMap((d) => [
        { id: `ht${d}a`, date: daysAgoIso(d), time: "06:30", deviceId: "d1", temp: 2.6, note: "" },
        { id: `ht${d}b`, date: daysAgoIso(d), time: "06:32", deviceId: "d2", temp: 1.2, note: "" },
        { id: `ht${d}c`, date: daysAgoIso(d), time: "06:34", deviceId: "d3", temp: -20.1, note: "" },
        { id: `ht${d}d`, date: daysAgoIso(d), time: "06:40", deviceId: "d4", temp: d === 2 ? 6.1 : 3.8, note: d === 2 ? "Vitrina napunjena prerano; podešeno." : "" },
        { id: `ht${d}e`, date: daysAgoIso(d), time: "16:00", deviceId: "d5", temp: 5.5, note: "" },
      ]),
      { id: "ht0a", date: daysAgoIso(0), time: "06:28", deviceId: "d1", temp: 2.9, note: "" },
      { id: "ht0b", date: daysAgoIso(0), time: "06:30", deviceId: "d2", temp: 1.6, note: "" },
      { id: "ht0c", date: daysAgoIso(0), time: "06:33", deviceId: "d3", temp: -19.2, note: "" },
      { id: "ht0d", date: daysAgoIso(0), time: "06:41", deviceId: "d4", temp: 4.2, note: "" },
    ],
    deliveries: [
      { id: "hd1", date: daysAgoIso(1), supplier: SUP.mljekara, product: "Jogurt, mlijeko, maslac", temp: 3.6, maxTemp: 4, packagingOk: true, accepted: true, note: "" },
      { id: "hd2", date: daysAgoIso(1), supplier: SUP.riba, product: "Losos, brancin", temp: 1.5, maxTemp: 2, packagingOk: false, accepted: false, note: "Oštećena ambalaža, reklamacija poslana." },
      { id: "hd3", date: daysAgoIso(0), supplier: SUP.pekara, product: "Kroasani, kruh", temp: 14, maxTemp: 25, packagingOk: true, accepted: true, note: "" },
    ],
    counts: [
      {
        id: "hc1", date: daysAgoIso(6), outlet: "dorucak", varianceValue: -21.9,
        lines: [
          { ingredientId: "jaja", expected: 330, counted: 300 },
          { ingredientId: "jogurt", expected: 150, counted: 140 },
          { ingredientId: "kroasan", expected: 70, counted: 70 },
          { ingredientId: "maslac", expected: 5.4, counted: 5 },
        ],
      },
    ],
    invoices: [
      { id: "hi1", number: "ML-26-6012", date: daysAgoIso(6), supplier: SUP.mljekara, lines: 7, total: 512.4, source: "xml" },
      { id: "hi2", number: "PZ-4471", date: daysAgoIso(4), supplier: SUP.pekara, lines: 4, total: 238.1, source: "foto" },
      { id: "hi3", number: "RP-2026-1203", date: daysAgoIso(2), supplier: SUP.riba, lines: 5, total: 389.75, source: "xml" },
    ],
  };
}

/** Fiktivni eRačun mljekare: maslac +14 %, jaja +7 %. */
export const hotelInvoiceXml = () =>
  ublXml({
    number: "ML-26-6190",
    date: daysAgoIso(0),
    supplier: SUP.mljekara,
    vatId: "HR00000000012",
    lines: [
      ["Maslac", 10, "KGM", 11.2],
      ["Mlijeko", 40, "LTR", 1.12],
      ["Jogurt, čaša", 120, "H87", 0.58],
      ["Sir gauda", 5, "KGM", 10.4],
      ["Jaja", 360, "H87", 0.31],
    ],
  });
