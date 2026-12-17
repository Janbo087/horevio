# Horevio

Food cost i F&B back-office za restorane i male hotele: eRačun XML (UBL 2.1), normativi s prinosom, alergeni (EU 14), simulator „Što ako?”, trošak doručka po gostu, otpad, jelovnik s baznom cijenom i CSV/XML cjenik (NN 132/2026).

Vite · React 18 · TypeScript · Tailwind CSS · lucide-react · Vitest. PWA (manifest + service worker).

## Lokalno pokretanje

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit testovi
npm run build    # produkcijski build u dist/
```

- `/` otvara aplikaciju, `/landing` prezentaciju i cijene.
- Podaci se spremaju u `localStorage` preglednika. Izvoz/uvoz JSON kopije je na stranici **Jelovnik i cjenik**.
- Primjer podataka je izmišljen i jasno označen. Briše se jednim klikom („Obriši primjer i kreni od nule”), a može se i vratiti.

## Besplatna objava na Cloudflare Pages

1. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** i odaberi repozitorij `Janbo087/horevio`.
2. Framework preset: *None* (ili Vite). **Build command:** `npm run build`. **Build output directory:** `dist`.
3. **Save and Deploy**. Svaki push na `main` automatski objavljuje novu verziju. `public/_redirects` osigurava da rute poput `/normativi` rade nakon osvježavanja.

## Izračuni

- Neto cijena = cijena s PDV-om / (1 + PDV).
- Bruto količina = neto količina po porciji / prinos %. Trošak stavke = bruto količina × nabavna cijena.
- Food cost % = trošak porcije / neto cijena. Bruto marža = neto cijena − trošak.
- Status: do 28 % zeleno, 28–35 % žuto, iznad 35 % crveno.

## Cjenik (NN 132/2026)

CSV: UTF-8 s BOM-om, stupci odvojeni točkom-zarezom: naziv usluge, aktualna cijena, posebni oblik prodaje, bazna cijena. Naziv datoteke: `OIB_VRSTA_ADRESA_OZNAKA-PM_CJENIK_USLUGA_BROJ_GGGGMMDD_SSMM`. Prije javne objave točnu strukturu i naziv provjeriti prema Pravilniku o načinu objave cjenika (NN 132/2026).

## Struktura i proširenja

- `src/lib` – čista logika (izračuni, UBL parser, cjenik) s testovima.
- `src/services/storage.ts` – sučelje `DataStore`; danas localStorage, kasnije Supabase bez promjene UI-ja.
- `src/services/ocr.ts` – sučelje `InvoiceOcrService` za čitanje računa s fotografije (Cloudflare Worker), vraća isti format kao XML parser.
