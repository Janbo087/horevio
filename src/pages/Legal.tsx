import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { navigate } from "../router";
import { Logo } from "../components/Logo";
import { LEGAL, legalComplete } from "../config/legal";

const op = () => (legalComplete ? `${LEGAL.operator}, OIB ${LEGAL.oib}, ${LEGAL.address}` : "pružatelj usluge Horevio (podaci u izradi)");

function H({ children }: { children: ReactNode }) {
  return <h2 className="mt-8 text-lg font-semibold text-ink">{children}</h2>;
}

function Uvjeti() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Uvjeti korištenja</h1>
      <p className="mt-2 text-sm text-slate-500">Vrijedi od {LEGAL.updated}</p>
      <H>1. Usluga</H>
      <p>Horevio je web aplikacija za izračun troškova hrane i pića, normative, alergene, skladište, HACCP evidencije i izradu cjenika. Uslugu pruža {op()}.</p>
      <H>2. Korisnički račun</H>
      <p>Aplikacija se može koristiti bez računa; tada se podaci spremaju samo u pregledniku korisnika. Uz račun korisnik odgovara za tajnost lozinke i točnost podataka koje unosi.</p>
      <H>3. Paketi i plaćanje</H>
      <p>Besplatni paket nema vremensko ograničenje. Plaćeni paketi naplaćuju se unaprijed, mjesečno ili godišnje, karticom preko Stripea. Pretplata se može otkazati u svakom trenutku i vrijedi do kraja plaćenog razdoblja.</p>
      <H>4. Odgovornost za izračune</H>
      <p>Izračuni se temelje na podacima koje unosi korisnik. Horevio ne zamjenjuje računovodstvo, službenu HACCP dokumentaciju ni pravni savjet. Korisnik provjerava zakonski cjenik i oznake alergena prije objave.</p>
      <H>5. Simulacija</H>
      <p>Simulacijski objekti, dobavljači, cijene i računi su izmišljeni i služe isključivo za prikaz rada aplikacije.</p>
      <H>6. Dostupnost i izmjene</H>
      <p>Usluga se pruža „kakva jest”. O bitnim izmjenama ovih uvjeta korisnici s računom obavještavaju se e-poštom najmanje 30 dana unaprijed.</p>
      <H>7. Mjerodavno pravo</H>
      <p>Na ove uvjete primjenjuje se pravo Republike Hrvatske.</p>
    </>
  );
}

function Privatnost() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Politika privatnosti</h1>
      <p className="mt-2 text-sm text-slate-500">Vrijedi od {LEGAL.updated} · u skladu s Općom uredbom o zaštiti podataka (GDPR)</p>
      <H>1. Voditelj obrade</H>
      <p>Voditelj obrade je {op()}{LEGAL.email ? `, e-mail ${LEGAL.email}` : ""}.</p>
      <H>2. Koje podatke obrađujemo</H>
      <ul className="list-disc space-y-1 pl-5">
        <li>Bez računa: nikakve osobne podatke. Poslovni podaci ostaju u pregledniku korisnika.</li>
        <li>Uz račun: e-mail adresu, naziv objekta i poslovne podatke koje korisnik unese (namirnice, normativi, evidencije).</li>
        <li>Pri plaćanju: podatke o pretplati. Podatke o kartici obrađuje isključivo Stripe.</li>
        <li>Fotografija računa: šalje se na obradu radi čitanja stavki i ne sprema se nakon obrade.</li>
      </ul>
      <H>3. Svrha i pravna osnova</H>
      <p>Pružanje usluge (izvršenje ugovora, čl. 6. st. 1. t. b GDPR-a), naplata (pravna obveza) i sigurnost sustava (legitimni interes).</p>
      <H>4. Izvršitelji obrade</H>
      <ul className="list-disc space-y-1 pl-5">
        <li>Supabase (baza podataka i prijava), regija EU.</li>
        <li>Cloudflare (hosting i serverske funkcije).</li>
        <li>Stripe (naplata pretplate).</li>
        <li>Google Gemini API (čitanje fotografije računa, samo kad korisnik pokrene tu funkciju).</li>
      </ul>
      <H>5. Rok čuvanja</H>
      <p>Podaci se čuvaju dok je račun aktivan. Nakon brisanja računa brišu se u roku od 30 dana, osim podataka koje je potrebno čuvati po zakonu.</p>
      <H>6. Prava korisnika</H>
      <p>Pristup, ispravak, brisanje, ograničenje obrade, prenosivost (JSON izvoz je dostupan u aplikaciji) i prigovor. Pritužba se može podnijeti Agenciji za zaštitu osobnih podataka (azop.hr).</p>
      <H>7. Kolačići</H>
      <p>Aplikacija ne koristi kolačiće za praćenje ni oglašavanje. Lokalna pohrana preglednika koristi se samo za rad aplikacije i prijavu.</p>
    </>
  );
}

export default function Legal({ kind }: { kind: "uvjeti" | "privatnost" }) {
  return (
    <div className="min-h-screen bg-alabaster">
      <header className="border-b border-line/70 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <button onClick={() => navigate("/")}><Logo /></button>
          <button className="btn-ghost py-1.5" onClick={() => (history.length > 1 ? history.back() : navigate("/"))}><ArrowLeft size={16} /> Natrag</button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-12 leading-relaxed text-slate-700">
        {!legalComplete && <div className="mb-6 rounded-lg border border-line bg-paper px-4 py-3 text-sm text-ink [border-left:2px_solid_#A16207]">Podaci o pružatelju usluge upisuju se prije javnog lansiranja.</div>}
        {kind === "uvjeti" ? <Uvjeti /> : <Privatnost />}
        <div className="mt-10 flex gap-4 text-sm"><button className="font-medium text-teal-deep hover:underline" onClick={() => navigate(kind === "uvjeti" ? "/privatnost" : "/uvjeti")}>{kind === "uvjeti" ? "Politika privatnosti" : "Uvjeti korištenja"} →</button></div>
      </main>
    </div>
  );
}
