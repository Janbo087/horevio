# Horevio

Food cost, normativi, skladište, HACCP i hotelski F&B na jednom mjestu, za restorane i male hotele.
PWA aplikacija na hrvatskom: radi u pregledniku, na mobitelu i bez instalacije.

**Javna stranica** (`/`): prikaz proizvoda, usporedba, cijene, česta pitanja, uvjeti korištenja i politika privatnosti.
**Simulacija**: dva potpuno fiktivna objekta, bez registracije:

| Simulacija | Što prikazuje |
|---|---|
| **Bistro Vala** (restoran) | 19 jela, restoran i bar, eRačun s poskupljenjem hobotnice, inventura, HACCP |
| **Hotel Vidikovac** (hotel) | 4 prodajna mjesta, doručak za 65 gostiju, banketi za 80 i 120 osoba, HACCP dnevnik |

Vođena tura u 4 koraka: uvoz eRačuna → poskupljenje +15 % → doručak za 65 gostiju → izvoz cjenika.
Gumb **„Pređi na svoje podatke”** briše simulaciju i otvara prazan radni prostor.

## Moduli

- **Pregled**: KPI-jevi, food cost po prodajnom mjestu, upozorenja (food cost iznad cilja, poskupljenja ≥ 5 %, niske zalihe, HACCP), analiza zarade i prodaje po jelu (nosioci zarade, popularna slaba marža, skriveni potencijal, za preradu ili micanje).
- **Namirnice i računi**: uvoz eRačuna (UBL 2.1 XML, Invoice i CreditNote), čitanje fotografije računa (Gemini), utjecaj nove cijene na jela, povijest cijena, dobavljači, 14 EU alergena.
- **Normativi**: sastojci s prinosom, ispis recepture, simulator „Što ako?” s prijedlogom prodajne cijene.
- **Skladište i inventura**: zaliha po prodajnom mjestu, minimalne količine, inventura s razlikom u eurima.
- **Hotel**: doručak po gostu, kalkulator banketa s ispisom ponude, otpad.
- **HACCP**: temperature hladnjaka, prijem robe, ispis dnevnog lista.
- **Jelovnik i cjenik**: matrica alergena za ispis, cjenik u CSV i XML formatu (NN 132/2026, bazna cijena).
- **Postavke**: objekt, prodajna mjesta, pretplata (Stripe), prijava i oblak (Supabase), sigurnosna kopija JSON.

Bez Supabase ključeva aplikacija radi u **lokalnom načinu**: podaci ostaju u pregledniku (localStorage).

## Tehnologija

Vite 5 · React 18 · TypeScript · Tailwind CSS · lucide-react · Vitest · Cloudflare Pages Functions · Supabase (Postgres + Auth + RLS) · Stripe Checkout · Gemini API.

```
src/            aplikacija (stranice, komponente, logika u src/lib, simulacije u src/demo)
functions/api/  serverske funkcije: ocr-invoice, stripe-checkout, stripe-webhook
server/         zajednički kod funkcija (Stripe potpis, Supabase REST)
supabase/       SQL migracija (tablice + Row Level Security)
public/         PWA manifest, service worker, _redirects
```

## Lokalno pokretanje

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 38 unit testova (food cost, prinos, zarada i prodaja po jelu, inventura, banketi, HACCP, UBL, cjenik, Stripe potpis, simulacije)
npm run build    # provjera tipova (app + funkcije) i produkcijski build u dist/
```

Serverske funkcije lokalno: `npx wrangler pages dev dist` (nakon `npm run build`), varijable u `.dev.vars`.

## Objava za 0 €

Sve usluge ispod imaju besplatni sloj dovoljan za početak. Limite i uvjete provjeri na stranici svake usluge prije objave.

### 1. Cloudflare Pages (hosting + funkcije)
1. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → repozitorij `horevio`.
2. Build command: `npm run build` · Output directory: `dist`.
3. Mapa `functions/` automatski postaje `/api/*`.
4. Varijable (Settings → Variables and Secrets) dodaj prema `.env.example`.

Bez ijedne varijable stranica, simulacija i lokalni način rada rade u potpunosti.

### 2. Supabase (prijava i oblak)
1. Novi projekt (preporuka: EU regija).
2. **SQL Editor** → zalijepi `supabase/migrations/001_horevio_schema.sql` → Run.
   Registracija automatski stvara organizaciju, ulogu vlasnika i besplatnu pretplatu.
3. **Authentication → URL Configuration**: Site URL = adresa na Cloudflareu.
4. U Cloudflare dodaj `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (build) te `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (tajna, samo funkcije). Pokreni novi build.

### 3. Gemini (čitanje fotografije računa)
1. Google AI Studio → **Get API key**.
2. Cloudflare: `GEMINI_API_KEY` (tajna), po želji `GEMINI_MODEL`.

Bez ključa gumb za fotografiju jasno javlja da čitanje nije uključeno; uvoz XML-a radi uvijek.

### 4. Stripe (pretplate)
1. Stripe → **Product catalog**: proizvodi „Horevio Restoran” i „Horevio Hotel”, svaki s mjesečnom i godišnjom cijenom.
2. ID-jeve cijena upiši u `STRIPE_PRICE_RESTORAN_MONTHLY`, `…_YEARLY`, `STRIPE_PRICE_HOTEL_MONTHLY`, `…_YEARLY`; tajni ključ u `STRIPE_SECRET_KEY`.
3. **Developers → Webhooks** → endpoint `https://<domena>/api/stripe-webhook`, događaji:
   `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`. Signing secret → `STRIPE_WEBHOOK_SECRET`.

Stripe ne naplaćuje mjesečnu članarinu, nego proviziju po uspješnoj transakciji.

## Objava na GitHub Pages (javni repo)

Workflow `.github/workflows/deploy-pages.yml` gradi aplikaciju s `VITE_BASE_PATH=/horevio/`, kopira `index.html` u `404.html` (osvježavanje dubokih ruta) i objavljuje `dist/`.
Ista aplikacija radi pod `/` (Cloudflare Pages, s funkcijama za OCR i Stripe) i pod `/horevio/` (GitHub Pages, samo statički dio: simulacije i lokalni način rada).

## Prije javnog pokretanja

- Upiši podatke pružatelja usluge u `src/config/legal.ts` (naziv, OIB, adresa, e-mail). Dok su prazni, pravne stranice to jasno prikazuju.
- Pravne tekstove i format cjenika daj na provjeru stručnoj osobi.
- Provjeri dostupnost naziva i domene.

## Sigurnost

- Tajni ključevi postoje samo u Cloudflare varijablama, nikad u kodu.
- Svaka tablica ima Row Level Security: korisnik vidi samo podatke svoje organizacije.
- Pretplatu u bazi mijenja isključivo Stripe webhook s provjerenim potpisom.
