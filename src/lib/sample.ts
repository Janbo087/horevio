import type { AppState, Ingredient, Dish } from "./types";

/**
 * PRIMJER PODATAKA – izmišljene namirnice, cijene i jela za isprobavanje.
 * Ne predstavljaju stvarni objekt ni stvarnog dobavljača.
 */
const ing = (id: string, name: string, category: string, unit: Ingredient["unit"], price: number, prevPrice: number, supplier: string, allergens: Ingredient["allergens"] = []): Ingredient =>
  ({ id, name, category, unit, price, prevPrice, supplier, allergens, updatedAt: "2026-12-01" });

export const SAMPLE_INGREDIENTS: Ingredient[] = [
  ing("i-brancin", "Brancin", "Riba", "kg", 14.5, 13.2, "Primjer Ribarnica", ["riba"]),
  ing("i-lignje", "Lignje", "Riba", "kg", 11.8, 11.8, "Primjer Ribarnica", ["mekusci"]),
  ing("i-skampi", "Škampi", "Riba", "kg", 26, 24.5, "Primjer Ribarnica", ["rakovi"]),
  ing("i-fuzi", "Fuži", "Tjestenina", "kg", 3.2, 3.2, "Primjer Veletrgovina", ["gluten", "jaja"]),
  ing("i-brasno", "Brašno T-550", "Suho", "kg", 0.85, 0.8, "Primjer Veletrgovina", ["gluten"]),
  ing("i-ulje", "Maslinovo ulje", "Ulja", "l", 9.8, 8.9, "Primjer Veletrgovina"),
  ing("i-cesnjak", "Češnjak", "Povrće", "kg", 6.5, 6.5, "Primjer Tržnica"),
  ing("i-rajcica", "Rajčica", "Povrće", "kg", 2.4, 1.9, "Primjer Tržnica"),
  ing("i-blitva", "Blitva", "Povrće", "kg", 2.6, 2.6, "Primjer Tržnica"),
  ing("i-krumpir", "Krumpir", "Povrće", "kg", 0.9, 0.85, "Primjer Tržnica"),
  ing("i-limun", "Limun", "Voće", "kg", 2.2, 2.2, "Primjer Tržnica"),
  ing("i-jaja", "Jaja", "Mliječno i jaja", "kom", 0.28, 0.24, "Primjer Farma", ["jaja"]),
  ing("i-mlijeko", "Mlijeko", "Mliječno i jaja", "l", 1.05, 1.05, "Primjer Mljekara", ["mlijeko"]),
  ing("i-maslac", "Maslac", "Mliječno i jaja", "kg", 9.5, 8.8, "Primjer Mljekara", ["mlijeko"]),
  ing("i-sir", "Tvrdi sir", "Mliječno i jaja", "kg", 12, 12, "Primjer Mljekara", ["mlijeko"]),
  ing("i-prsut", "Pršut", "Suhomesnato", "kg", 24, 23, "Primjer Mesnica"),
  ing("i-kruh", "Kruh", "Pekarski", "kom", 1.2, 1.2, "Primjer Pekara", ["gluten"]),
  ing("i-kroasan", "Kroasan", "Pekarski", "kom", 0.65, 0.6, "Primjer Pekara", ["gluten", "mlijeko", "jaja"]),
  ing("i-jogurt", "Jogurt", "Mliječno i jaja", "kom", 0.55, 0.55, "Primjer Mljekara", ["mlijeko"]),
  ing("i-sok", "Sok od naranče", "Pića", "l", 2.1, 2.1, "Primjer Veletrgovina"),
  ing("i-kava", "Kava u zrnu", "Pića", "kg", 22, 19.5, "Primjer Pržionica"),
  ing("i-vino", "Bijelo vino", "Pića", "l", 4.5, 4.5, "Primjer Vinarija", ["sulfiti"]),
  ing("i-pivo", "Pivo 0,33", "Pića", "kom", 0.95, 0.95, "Primjer Veletrgovina", ["gluten"]),
];

const dish = (id: string, name: string, outlet: Dish["outlet"], category: string, price: number, basePrice: number, vat: Dish["vat"], lines: [string, number, number][]): Dish => ({
  id, name, outlet, category, price, basePrice, vat,
  lines: lines.map(([ingredientId, qty, yieldPct]) => ({ ingredientId, qty, yieldPct })),
});

export const SAMPLE_DISHES: Dish[] = [
  dish("d-brancin", "Brancin s blitvom i krumpirom", "restoran", "Glavna jela", 24, 22, 13, [["i-brancin", 0.22, 60], ["i-blitva", 0.15, 80], ["i-krumpir", 0.15, 85], ["i-ulje", 0.03, 100], ["i-cesnjak", 0.005, 85], ["i-limun", 0.03, 100]]),
  dish("d-fuzi", "Fuži sa škampima", "restoran", "Tjestenine", 19, 18, 13, [["i-fuzi", 0.12, 100], ["i-skampi", 0.08, 50], ["i-rajcica", 0.1, 90], ["i-ulje", 0.02, 100], ["i-cesnjak", 0.005, 85], ["i-vino", 0.03, 100]]),
  dish("d-lignje", "Pržene lignje", "restoran", "Glavna jela", 16, 16, 13, [["i-lignje", 0.25, 70], ["i-brasno", 0.04, 100], ["i-ulje", 0.06, 100], ["i-limun", 0.03, 100], ["i-krumpir", 0.15, 85]]),
  dish("d-prsut", "Pršut i sir", "restoran", "Predjela", 14, 13, 13, [["i-prsut", 0.08, 95], ["i-sir", 0.07, 95], ["i-kruh", 0.25, 100]]),
  dish("d-juha", "Juha od rajčice", "restoran", "Juhe", 6, 6, 13, [["i-rajcica", 0.3, 90], ["i-ulje", 0.01, 100], ["i-cesnjak", 0.005, 85], ["i-kruh", 0.15, 100]]),
  dish("d-espresso", "Espresso", "bar", "Topli napitci", 1.8, 1.6, 25, [["i-kava", 0.008, 100]]),
  dish("d-bijela", "Kava s mlijekom", "bar", "Topli napitci", 2.2, 2, 25, [["i-kava", 0.008, 100], ["i-mlijeko", 0.08, 100]]),
  dish("d-vino", "Bijelo vino 0,1 l", "bar", "Vino", 3.5, 3.5, 25, [["i-vino", 0.1, 100]]),
  dish("d-pivo", "Pivo 0,33 l", "bar", "Pivo", 4, 3.8, 25, [["i-pivo", 1, 100]]),
  dish("d-omlet", "Omlet sa sirom", "dorucak", "Topli doručak", 7.5, 7, 13, [["i-jaja", 3, 100], ["i-sir", 0.04, 95], ["i-maslac", 0.01, 100], ["i-kruh", 0.2, 100]]),
  dish("d-kroasan", "Kroasan i jogurt", "dorucak", "Kontinentalni", 4.5, 4.5, 13, [["i-kroasan", 1, 100], ["i-jogurt", 1, 100], ["i-maslac", 0.015, 100]]),
  dish("d-pomodoro", "Fuži pomodoro", "room", "Tjestenine", 14, 13, 13, [["i-fuzi", 0.12, 100], ["i-rajcica", 0.2, 90], ["i-ulje", 0.02, 100], ["i-cesnjak", 0.005, 85], ["i-sir", 0.02, 95]]),
  dish("d-sendvic", "Sendvič s pršutom", "room", "Hladna jela", 11, 10, 13, [["i-kruh", 0.5, 100], ["i-prsut", 0.06, 95], ["i-sir", 0.04, 95], ["i-rajcica", 0.05, 90], ["i-maslac", 0.01, 100]]),
];

export function sampleState(): AppState {
  return {
    schema: 1,
    isSample: true,
    settings: {
      businessName: "Primjer objekta",
      oib: "00000000000",
      objectType: "Restoran",
      address: "Primjer ulica 1, Grad",
      outletCode: "PM1",
      targetFoodCost: 30,
    },
    ingredients: structuredClone(SAMPLE_INGREDIENTS),
    dishes: structuredClone(SAMPLE_DISHES),
    breakfast: {
      guests: 24,
      budgetPerGuest: 4.5,
      items: [
        { ingredientId: "i-jaja", qtyPerGuest: 2 },
        { ingredientId: "i-kroasan", qtyPerGuest: 1 },
        { ingredientId: "i-kruh", qtyPerGuest: 0.25 },
        { ingredientId: "i-maslac", qtyPerGuest: 0.02 },
        { ingredientId: "i-jogurt", qtyPerGuest: 1 },
        { ingredientId: "i-sok", qtyPerGuest: 0.2 },
        { ingredientId: "i-kava", qtyPerGuest: 0.016 },
        { ingredientId: "i-prsut", qtyPerGuest: 0.03 },
        { ingredientId: "i-sir", qtyPerGuest: 0.03 },
      ],
    },
    waste: [
      { id: "w1", date: "2026-12-12", outlet: "restoran", ingredientId: "i-brancin", qty: 0.8, reason: "istek", cost: 11.6 },
      { id: "w2", date: "2026-12-13", outlet: "dorucak", ingredientId: "i-kroasan", qty: 9, reason: "istek", cost: 5.85 },
      { id: "w3", date: "2026-12-14", outlet: "bar", ingredientId: "i-mlijeko", qty: 2, reason: "ostecenje", cost: 2.1 },
      { id: "w4", date: "2026-12-15", outlet: "restoran", ingredientId: "i-rajcica", qty: 1.5, reason: "priprema", cost: 3.6 },
    ],
  };
}

export function emptyState(): AppState {
  const s = sampleState();
  return {
    schema: 1,
    isSample: false,
    settings: { ...s.settings, businessName: "", oib: "", address: "", outletCode: "" },
    ingredients: [],
    dishes: [],
    breakfast: { guests: 0, budgetPerGuest: 4.5, items: [] },
    waste: [],
  };
}

/** Primjer eRačuna u UBL 2.1 formatu (izmišljeni dobavljač i iznosi). */
export const SAMPLE_INVOICE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:mfin.gov.hr:cius-2025:1.0</cbc:CustomizationID>
  <cbc:ID>PRIMJER-2026-0412</cbc:ID>
  <cbc:IssueDate>2026-12-16</cbc:IssueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>Primjer Dobavljač d.o.o.</cbc:Name></cac:PartyName>
      <cac:PartyTaxScheme><cbc:CompanyID>HR00000000000</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
      <cac:PartyLegalEntity><cbc:RegistrationName>Primjer Dobavljač d.o.o.</cbc:RegistrationName></cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="KGM">6</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">93.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Brancin</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">15.50</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
  <cac:InvoiceLine>
    <cbc:ID>2</cbc:ID>
    <cbc:InvoicedQuantity unitCode="KGM">10</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">26.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Rajčica</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">2.60</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
  <cac:InvoiceLine>
    <cbc:ID>3</cbc:ID>
    <cbc:InvoicedQuantity unitCode="LTR">5</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">52.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Maslinovo ulje</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">10.40</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
  <cac:InvoiceLine>
    <cbc:ID>4</cbc:ID>
    <cbc:InvoicedQuantity unitCode="GRM">500</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">9.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Kapari</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">18.00</cbc:PriceAmount><cbc:BaseQuantity unitCode="GRM">1000</cbc:BaseQuantity></cac:Price>
  </cac:InvoiceLine>
  <cac:InvoiceLine>
    <cbc:ID>5</cbc:ID>
    <cbc:InvoicedQuantity unitCode="H87">60</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">18.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Jaja</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">0.30</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
</Invoice>
`;
