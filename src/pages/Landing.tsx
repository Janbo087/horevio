import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { navigate } from "../router";
import { Logo } from "../components/Logo";
import { Accordion, Segmented } from "../components/ui";
import { useStore } from "../store";
import { PLANS, FC_AMBER, FC_GREEN } from "../lib/constants";
import { netPrice, suggestedPrice } from "../lib/calc";
import { eur, pct } from "../lib/format";

const PRESETS = [
  { name: "Brancin s blitvom", price: 24, cost: 6.46, vat: 13 },
  { name: "Rižoto sa škampima", price: 22, cost: 6.05, vat: 13 },
  { name: "Spritz", price: 8, cost: 1.66, vat: 25 },
];

function Row({ label, value, sub, strong = false }: { label: string; value: string; sub?: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-3">
      <div className="text-[13px] text-stoneink">{label}{sub && <span className="ml-1.5 text-muted">{sub}</span>}</div>
      <div className={`num ${strong ? "font-serif text-[30px] leading-none tracking-[-0.02em] text-ink" : "text-[14px] font-semibold text-ink"}`}>{value}</div>
    </div>
  );
}

/** Interaktivna kalkulacija porcije: mali financijski instrument umjesto grafičkog mjerača. */
function MarginLedger() {
  const [preset, setPreset] = useState(0);
  const [price, setPrice] = useState(PRESETS[0].price);
  const [change, setChange] = useState(0);
  const p = PRESETS[preset];
  const cost = p.cost * (1 + change / 100);
  const net = netPrice(price, p.vat);
  const fc = (cost / net) * 100;
  const margin = net - cost;
  const sugg = suggestedPrice(cost, 30, p.vat);
  const status = fc <= FC_GREEN
    ? { dot: "bg-positive", text: "text-positive", line: `Zdrava marža · ostaje ${eur(margin)} po porciji` }
    : fc <= FC_AMBER
      ? { dot: "bg-ochre", text: "text-ochre", line: `Marža je još dobra · cijena od ${eur(sugg)} vraća food cost na 30 %` }
      : { dot: "bg-terra", text: "text-terra", line: `Vrijeme za korekciju · prijedlog cijene ${eur(sugg)}` };
  const fcW = Math.min(100, (fc / 50) * 100);
  return (
    <div className="rounded-xl border border-line bg-paper shadow-lg">
      <div className="flex items-baseline justify-between border-b border-line px-6 pb-3 pt-5">
        <div className="font-serif text-[21px] tracking-[-0.015em] text-ink">Kalkulacija porcije</div>
        <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">Fiktivni primjer</div>
      </div>
      <div className="no-scrollbar flex gap-5 overflow-x-auto border-b border-line px-6">
        {PRESETS.map((x, i) => (
          <button key={x.name} onClick={() => { setPreset(i); setPrice(x.price); setChange(0); }} className={`-mb-px whitespace-nowrap border-b py-3 text-[13px] font-semibold transition-colors ${i === preset ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}>{x.name}</button>
        ))}
      </div>
      <div className="space-y-4 px-6 pb-2 pt-5">
        <label className="block">
          <div className="flex items-baseline justify-between text-[12.5px] text-stoneink"><span>Prodajna cijena <span className="text-muted">s PDV-om</span></span><span className="num font-semibold text-ink">{eur(price)}</span></div>
          <input aria-label="Prodajna cijena" type="range" min={Math.round(p.price * 0.6)} max={Math.round(p.price * 1.5)} step={0.5} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="hairline-range mt-1" />
        </label>
        <label className="block">
          <div className="flex items-baseline justify-between text-[12.5px] text-stoneink"><span>Promjena cijene dobavljača</span><span className={`num font-semibold ${change > 0 ? "text-terra" : change < 0 ? "text-positive" : "text-ink"}`}>{change > 0 ? "+" : ""}{change} %</span></div>
          <input aria-label="Promjena cijene dobavljača" type="range" min={-20} max={50} step={1} value={change} onChange={(e) => setChange(Number(e.target.value))} className="hairline-range mt-1" />
        </label>
      </div>
      <div className="px-6 pt-3">
        <Row label="Neto cijena" sub={`bez PDV-a ${p.vat} %`} value={eur(net)} />
        <Row label="Trošak porcije" value={eur(cost)} />
        <div className="border-t border-line py-3">
          <div className="flex items-baseline justify-between"><span className="text-[13px] text-stoneink">Food cost <span className="text-muted">cilj 30 %</span></span><span className={`num text-[14px] font-semibold ${status.text}`}>{pct(fc)}</span></div>
          <div className="relative mt-2.5 h-1 bg-sand">
            <div className={`absolute inset-y-0 left-0 transition-all duration-300 ${status.dot}`} style={{ width: fcW + "%" }} />
            <div className="absolute -top-1 h-3 w-px bg-ink" style={{ left: "60%" }} title="Cilj 30 %" />
          </div>
        </div>
        <Row label="Bruto dobit po porciji" value={eur(margin)} strong />
      </div>
      <div className="flex items-center gap-2.5 border-t border-line bg-[#FBFAF7] px-6 py-3.5 text-[13px] font-medium">
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dot}`} />
        <span className={status.text}>{status.line}</span>
      </div>
    </div>
  );
}

const CAPABILITIES = [
  { n: "01", t: "eRačun i fotografija računa", d: "UBL 2.1 račun ili fotografija postaje nova nabavna cijena. Nitko ništa ne prepisuje." },
  { n: "02", t: "Normativi s prinosom", d: "Neto količina i prinos nakon čišćenja daju stvarni trošak porcije, ne procjenu." },
  { n: "03", t: "Menu engineering i „Što ako?”", d: "Koja jela nose zaradu, a koja samo posao. Poskupljenje i nova cijena u sekundi." },
  { n: "04", t: "Alergeni i zakonski cjenik", d: "14 EU alergena nasljeđuje se iz namirnica. Cjenik u CSV i XML formatu po NN 132/2026." },
];
const RESTAURANT = [
  "Svaki račun odmah mijenja cijenu porcije i maržu",
  "Jela koja gube zaradu vidite prije kraja mjeseca",
  "Prijedlog prodajne cijene za ciljani food cost",
  "Matrica alergena za goste spremna za ispis",
  "Inventura s razlikom u eurima, ne u kilogramima",
];
const HOTEL = [
  "Restoran, bar, doručak i room service odvojeno",
  "Trošak doručka po gostu u odnosu na budžet",
  "Banketi: trošak, marža i ponuda po osobi",
  "HACCP temperature i prijem robe s dnevnim listom",
  "Zalihe po prodajnom mjestu i minimalne količine",
];

type Cell = true | false | string;
const COMPARE: { row: string; h: Cell; s: Cell; e: Cell }[] = [
  { row: "Početna cijena", h: "0 €, bez kartice", s: "obično 15–30 € mj.", e: "obično 200 €+ mj. i uvođenje" },
  { row: "Restoran, bar, doručak, room service", h: true, s: false, e: true },
  { row: "Uvoz hrvatskog eRačuna (UBL XML)", h: true, s: "rijetko", e: "ovisi o integraciji" },
  { row: "Normativi s prinosom i alergenima", h: true, s: true, e: true },
  { row: "Cjenik po NN 132/2026 (CSV/XML)", h: true, s: false, e: false },
  { row: "Doručak po gostu i banketi", h: true, s: false, e: true },
  { row: "HACCP temperature i prijem robe", h: true, s: false, e: "djelomično" },
  { row: "Android, iPhone i računalo", h: true, s: "često jedna platforma", e: true },
  { row: "Početak rada", h: "isti dan", s: "isti dan", e: "tjednima" },
];
const cell = (c: Cell, strong = false) =>
  c === true ? <Check size={17} strokeWidth={1.6} className={`mx-auto ${strong ? "text-forest" : "text-stoneink"}`} aria-label="da" /> : c === false ? <span className="text-muted" aria-label="ne">—</span> : <span className={strong ? "font-semibold text-forest" : "text-stoneink"}>{c}</span>;

const FAQ = [
  { q: "Trebam li karticu za početak?", a: "Ne. Besplatni paket radi bez kartice i bez vremenskog ograničenja. Plaćeni paketi mogu se otkazati u svakom trenutku." },
  { q: "Što je simulacija?", a: "Dva potpuno izmišljena objekta, Bistro Vala i Hotel Vidikovac, s jelovnikom, dobavljačima, računima i HACCP evidencijom. Sve funkcije rade, a vaši podaci ostaju odvojeni. Jednim klikom prelazite na prazan radni prostor." },
  { q: "Gdje se spremaju podaci?", a: "Bez prijave podaci ostaju u vašem pregledniku i mogu se preuzeti kao JSON kopija. Uz korisnički račun spremaju se u bazu u EU (Supabase) sa zaštitom po organizaciji." },
  { q: "Radi li uz moju kasu?", a: "Horevio ne ovisi o kasi. Prodaja po jelu upisuje se kao broj porcija u 30 dana i koristi za menu engineering. Izravne veze s kasama su u planu." },
  { q: "Je li cjenik spreman za objavu po NN 132/2026?", a: "Horevio izrađuje CSV (UTF-8, točka-zarez) i XML s nazivom usluge, aktualnom i baznom cijenom te nazivom datoteke iz OIB-a i oznake prodajnog mjesta. Strukturu prije objave usporedite s Pravilnikom o načinu objave cjenika." },
  { q: "Radi li bez interneta?", a: "Aplikacija se instalira na početni zaslon i otvara se i bez mreže. Uvoz fotografije računa i sinkronizacija trebaju internet." },
];

const wrap = "mx-auto max-w-[1180px] px-5 md:px-10";

export default function Landing() {
  const { switchWorkspace, leaveDemo } = useStore();
  const [yearly, setYearly] = useState(false);
  const [kind, setKind] = useState<"demo-restoran" | "demo-hotel">("demo-restoran");
  const startDemo = (k: "demo-restoran" | "demo-hotel") => { switchWorkspace(k); navigate("/app"); };
  const startOwn = () => { leaveDemo(); navigate("/app"); };

  return (
    <div className="min-h-screen overflow-x-hidden bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className={`${wrap} flex h-16 items-center justify-between`}>
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Horevio"><Logo /></button>
          <nav className="hidden items-center gap-9 text-[13.5px] font-medium text-stoneink md:flex">
            <a href="#mogucnosti" className="transition-colors hover:text-ink">Mogućnosti</a>
            <a href="#cijene" className="transition-colors hover:text-ink">Cijene</a>
            <a href="#pitanja" className="transition-colors hover:text-ink">Pitanja</a>
          </nav>
          <button className="btn-primary px-3.5 py-2 md:px-4" onClick={() => navigate("/app")}>Otvori aplikaciju</button>
        </div>
      </header>

      <section className={`${wrap} grid gap-14 pb-20 pt-14 md:pb-28 md:pt-24 lg:grid-cols-12 lg:gap-10`}>
        <div className="lg:col-span-7 lg:pr-6">
          <h1 className="display animate-rise text-[52px] leading-[0.98] md:text-[84px]">
            Mirna kontrola nad <em className="italic text-forest">svakom porcijom.</em>
          </h1>
          <p className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-stoneink md:text-[18px]">
            Računi dobavljača postaju cijena porcije, a svako jelo pokazuje koliko vam stvarno ostaje. Za restorane i male hotele, bez Excela.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Segmented value={kind} onChange={setKind} items={[{ id: "demo-restoran", label: "Restoran" }, { id: "demo-hotel", label: "Hotel" }]} />
              <button className="btn-primary whitespace-nowrap px-5 py-3 text-[15px]" onClick={() => startDemo(kind)}>Isprobaj simulaciju <ArrowRight size={16} strokeWidth={1.75} /></button>
            </div>
            <button className="btn-quiet whitespace-nowrap text-[15px]" onClick={startOwn}>Kreni sa svojim podacima <ArrowRight size={15} strokeWidth={1.75} /></button>
          </div>
          <dl className="mt-14 grid max-w-xl grid-cols-3 border-t border-line text-[13px]">
            {[["Bez registracije", "simulacija odmah"], ["0 € za početak", "bez kartice"], ["Svaki uređaj", "telefon i računalo"]].map(([a, b], i) => (
              <div key={a} className={`pt-4 ${i ? "border-l border-line pl-4" : ""}`}><dt className="font-semibold text-ink">{a}</dt><dd className="mt-0.5 text-muted">{b}</dd></div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-5 lg:pt-4">
          <MarginLedger />
        </div>
      </section>

      <div className="border-y border-line bg-paper">
        <div className={`${wrap} grid grid-cols-2 md:grid-cols-4`}>
          {["eRačun UBL 2.1 · EN 16931", "14 EU alergena", "Cjenik NN 132/2026", "HACCP evidencije"].map((t, i) => (
            <div key={t} className={`py-5 font-mono text-[11px] uppercase tracking-[0.12em] text-stoneink ${i % 2 ? "pl-5 md:pl-6" : "md:pl-6"} ${i ? "md:border-l md:border-line" : "md:pl-0"} ${i % 2 ? "border-l border-line" : ""}`}>{t}</div>
          ))}
        </div>
      </div>

      <section id="mogucnosti" className={`${wrap} scroll-mt-20 py-24 md:py-32`}>
        <div className="grid gap-6 md:grid-cols-12">
          <h2 className="display text-[40px] leading-[1.02] md:col-span-7 md:text-[56px]">Sve što kuhinja i hotel trebaju, na jednom mjestu.</h2>
          <p className="max-w-md self-end text-[16px] leading-relaxed text-stoneink md:col-span-5">Isti normativi i cijene vrijede za svako prodajno mjesto. Pregled za cijeli objekt ili samo za jedno mjesto.</p>
        </div>
        <div className="mt-16 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((c) => (
            <div key={c.n} className="bg-canvas p-7 md:p-8">
              <div className="font-mono text-[11px] tracking-[0.12em] text-muted">{c.n}</div>
              <h3 className="mt-10 font-serif text-[24px] leading-[1.15] tracking-[-0.015em] text-ink">{c.t}</h3>
              <p className="mt-3 text-[14.5px] leading-relaxed text-stoneink">{c.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-24 grid border-t border-line md:grid-cols-2">
          {[{ title: "Restorani", items: RESTAURANT, demo: "demo-restoran" as const, link: "Otvori simulaciju restorana" }, { title: "Hoteli", items: HOTEL, demo: "demo-hotel" as const, link: "Otvori simulaciju hotela" }].map((g, gi) => (
            <div key={g.title} className={`pt-10 ${gi ? "md:border-l md:border-line md:pl-12" : "md:pr-12"} ${gi ? "mt-12 md:mt-0" : ""}`}>
              <h3 className="display text-[36px] leading-none">{g.title}</h3>
              <ul className="mt-8 border-t border-line">
                {g.items.map((t) => <li key={t} className="flex gap-4 border-b border-line py-3.5 text-[15px] text-ink"><span className="mt-[9px] h-px w-3 shrink-0 bg-forest" />{t}</li>)}
              </ul>
              <button className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink underline decoration-line underline-offset-[6px] hover:decoration-ink" onClick={() => startDemo(g.demo)}>{g.link} <ArrowRight size={14} strokeWidth={1.75} /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className={`${wrap} grid md:grid-cols-3`}>
          {[["Učitajte račun.", "XML eRačun, fotografija ili PDF."], ["Vidite utjecaj.", "Svako pogođeno jelo pokazuje novi food cost i maržu."], ["Odlučite mirno.", "Nova cijena, manja porcija ili druga namirnica, uz brojke."]].map(([t, d], i) => (
            <div key={t} className={`py-12 md:py-16 ${i ? "border-t border-line md:border-l md:border-t-0 md:pl-10" : "md:pr-10"}`}>
              <div className="font-mono text-[11px] tracking-[0.12em] text-muted">0{i + 1}</div>
              <div className="mt-4 font-serif text-[30px] leading-tight tracking-[-0.02em] text-ink">{t}</div>
              <p className="mt-2 text-[14.5px] leading-relaxed text-stoneink">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="usporedba" className={`${wrap} scroll-mt-20 py-24 md:py-32`}>
        <div className="grid gap-6 md:grid-cols-12">
          <h2 className="display text-[40px] leading-[1.02] md:col-span-6 md:text-[56px]">Usporedba</h2>
          <p className="max-w-md self-end text-[16px] leading-relaxed text-stoneink md:col-span-6">Gdje je Horevio u odnosu na tipične kategorije alata na tržištu. Rasponi cijena su okvirni.</p>
        </div>
        <div className="no-scrollbar mt-14 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-ink">
                <th className="py-4 pr-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted" />
                <th className="w-[22%] border-x border-t border-line bg-paper px-4 py-4 text-center font-serif text-[20px] font-medium text-forest">Horevio</th>
                <th className="w-[22%] px-4 py-4 text-center text-[13px] font-semibold text-stoneink">Jednostavni alati za jednu kuhinju</th>
                <th className="w-[22%] px-4 py-4 text-center text-[13px] font-semibold text-stoneink">Skupi hotelski ERP-ovi</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((r) => (
                <tr key={r.row} className="border-b border-line">
                  <td className="py-4 pr-4 text-ink">{r.row}</td>
                  <td className="border-x border-line bg-paper px-4 py-4 text-center">{cell(r.h, true)}</td>
                  <td className="px-4 py-4 text-center">{cell(r.s)}</td>
                  <td className="px-4 py-4 text-center">{cell(r.e)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="cijene" className="scroll-mt-20 border-t border-line bg-[#F1EEE7] py-24 md:py-32">
        <div className={wrap}>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="display text-[40px] leading-[1.02] md:text-[56px]">Cijene</h2>
              <p className="mt-4 max-w-md text-[16px] leading-relaxed text-stoneink">Bez ugovorne obveze. Paket se mijenja ili otkazuje u Postavkama.</p>
            </div>
            <Segmented value={yearly ? "y" : "m"} onChange={(v) => setYearly(v === "y")} items={[{ id: "m", label: "Mjesečno" }, { id: "y", label: <>Godišnje <span className={yearly ? "text-[#BFD3C5]" : "text-positive"}>−17 %</span></> }]} />
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
            {PLANS.map((p) => {
              const featured = p.id === "restoran";
              const price = yearly ? p.yearly : p.monthly;
              return (
                <div key={p.id} className={`flex flex-col p-8 md:p-9 ${featured ? "bg-paper" : "bg-canvas"}`}>
                  <div className="h-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-forest">{featured ? "Preporučeno" : ""}</div>
                  <h3 className="mt-3 font-serif text-[28px] leading-none tracking-[-0.02em] text-ink">{p.name}</h3>
                  <div className="mt-2 text-[13.5px] text-stoneink">{p.tagline}</div>
                  <div className="mt-8 flex items-baseline gap-2"><span className="num font-serif text-[52px] leading-none tracking-[-0.03em] text-ink">{eur(price).replace(",00", "")}</span><span className="text-[13px] text-muted">{p.id === "free" ? "bez kartice" : yearly ? "godišnje" : "mjesečno"}</span></div>
                  <div className="mt-2 h-5 text-[12.5px] text-positive">{yearly && p.id !== "free" ? `${eur(p.yearly / 12)} mjesečno, 2 mjeseca gratis` : ""}</div>
                  <ul className="mt-6 flex-1 border-t border-line text-[14px] text-ink">
                    {p.features.map((i) => <li key={i} className="flex gap-3 border-b border-line py-3"><Check size={15} strokeWidth={1.6} className="mt-0.5 shrink-0 text-forest" /> {i}</li>)}
                  </ul>
                  <button className={`mt-8 w-full py-3 ${featured ? "btn-primary" : "btn-ghost"}`} onClick={p.id === "free" ? startOwn : () => startDemo(p.id === "hotel" ? "demo-hotel" : "demo-restoran")}>{p.id === "free" ? "Kreni besplatno" : "Isprobaj u simulaciji"}</button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="pitanja" className={`${wrap} grid scroll-mt-20 gap-10 py-24 md:grid-cols-12 md:py-32`}>
        <div className="md:col-span-4">
          <h2 className="display text-[40px] leading-[1.02] md:text-[56px]">Česta pitanja</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-stoneink">Kratki, jasni odgovori prije nego što krenete.</p>
        </div>
        <div className="md:col-span-8"><Accordion items={FAQ} /></div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className={`${wrap} flex flex-col items-start justify-between gap-8 py-20 md:flex-row md:items-end md:py-24`}>
          <div>
            <h2 className="display max-w-2xl text-[38px] leading-[1.04] md:text-[52px]">Isprobajte na izmišljenom objektu.</h2>
            <p className="mt-4 text-[16px] text-stoneink">Četiri vođena scenarija, bez registracije i bez kartice.</p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button className="btn-primary px-5 py-3" onClick={() => startDemo("demo-restoran")}>Simulacija restorana</button>
            <button className="btn-ghost px-5 py-3" onClick={() => startDemo("demo-hotel")}>Simulacija hotela</button>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className={`${wrap} flex flex-col justify-between gap-6 py-10 text-[13px] text-stoneink md:flex-row md:items-center`}>
          <div className="flex items-center gap-4"><Logo size={22} /><span className="hidden text-muted md:inline">Food cost i back-office za restorane i male hotele</span></div>
          <div className="flex flex-wrap gap-6">
            <button className="hover:text-ink" onClick={() => navigate("/uvjeti")}>Uvjeti korištenja</button>
            <button className="hover:text-ink" onClick={() => navigate("/privatnost")}>Politika privatnosti</button>
            <button className="hover:text-ink" onClick={() => navigate("/app")}>Aplikacija</button>
            <span className="text-muted">© 2026 Horevio</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
