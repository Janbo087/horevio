import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { navigate } from "../router";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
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
    ? { dot: "bg-positive", text: "text-positive", line: `Jelo zarađuje. Ostaje ti ${eur(margin)} po porciji.` }
    : fc <= FC_AMBER
      ? { dot: "bg-ochre", text: "text-ochre", line: `Na granici. Za food cost od 30 % cijena mora biti ${eur(sugg)}.` }
      : { dot: "bg-terra", text: "text-terra", line: `Ovo jelo ti jede maržu. Digni cijenu na ${eur(sugg)} ili smanji trošak porcije.` };
  const fcW = Math.min(100, (fc / 50) * 100);
  return (
    <div className="rounded-xl border border-line bg-paper shadow-lg">
      <div className="flex items-baseline justify-between border-b border-line px-6 pb-3 pt-5">
        <div className="font-serif text-[21px] tracking-[-0.015em] text-ink">Koliko ti ostaje od tanjura</div>
        <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">Primjer</div>
      </div>
      <div className="no-scrollbar flex gap-5 overflow-x-auto border-b border-line px-6">
        {PRESETS.map((x, i) => (
          <button key={x.name} onClick={() => { setPreset(i); setPrice(x.price); setChange(0); }} className={`-mb-px whitespace-nowrap border-b py-3 text-[13px] font-semibold transition-colors ${i === preset ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}>{x.name}</button>
        ))}
      </div>
      <div className="space-y-4 px-6 pb-2 pt-5">
        <label className="block">
          <div className="flex items-baseline justify-between text-[12.5px] text-stoneink"><span>Cijena na jelovniku <span className="text-muted">s PDV-om</span></span><span className="num font-semibold text-ink">{eur(price)}</span></div>
          <input aria-label="Cijena na jelovniku" type="range" min={Math.round(p.price * 0.6)} max={Math.round(p.price * 1.5)} step={0.5} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="hairline-range mt-1" />
        </label>
        <label className="block">
          <div className="flex items-baseline justify-between text-[12.5px] text-stoneink"><span>Dobavljač digne cijenu za</span><span className={`num font-semibold ${change > 0 ? "text-terra" : change < 0 ? "text-positive" : "text-ink"}`}>{change > 0 ? "+" : ""}{change} %</span></div>
          <input aria-label="Promjena cijene dobavljača" type="range" min={-20} max={50} step={1} value={change} onChange={(e) => setChange(Number(e.target.value))} className="hairline-range mt-1" />
        </label>
      </div>
      <div className="px-6 pt-3">
        <Row label="Cijena bez PDV-a" sub={`PDV ${p.vat} %`} value={eur(net)} />
        <Row label="Namirnice u porciji" value={eur(cost)} />
        <div className="border-t border-line py-3">
          <div className="flex items-baseline justify-between"><span className="text-[13px] text-stoneink">Food cost <span className="text-muted">cilj 30 %</span></span><span className={`num text-[14px] font-semibold ${status.text}`}>{pct(fc)}</span></div>
          <div className="relative mt-2.5 h-1 bg-sand">
            <div className={`absolute inset-y-0 left-0 transition-all duration-300 ${status.dot}`} style={{ width: fcW + "%" }} />
            <div className="absolute -top-1 h-3 w-px bg-ink" style={{ left: "60%" }} title="Cilj 30 %" />
          </div>
        </div>
        <Row label="Ostaje ti po porciji" value={eur(margin)} strong />
      </div>
      <div className="flex items-center gap-2.5 border-t border-line bg-tint px-6 py-3.5 text-[13px] font-medium">
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dot}`} />
        <span className={status.text}>{status.line}</span>
      </div>
    </div>
  );
}

const CAPABILITIES = [
  { n: "01", t: "eRačun umjesto prepisivanja", d: "Učitaš XML eRačun ili uslikaš račun. Nove cijene sjednu na namirnice, a svako jelo u kojem su odmah dobije novi food cost." },
  { n: "02", t: "Normativi s pravim prinosom", d: "Očišćeni brancin nije kilogram koji si platio. Prinos ulazi u trošak porcije, pa broj odgovara onome što stvarno ide na tanjur." },
  { n: "03", t: "Što zarađuje, a što samo radi gužvu", d: "Zarada i prodaja po jelu, za svako prodajno mjesto. „Što ako?” pokaže što poskupljenje radi jelovniku prije nego što stigne sljedeći račun." },
  { n: "04", t: "Alergeni i zakonski cjenik", d: "14 EU alergena prati namirnicu do jela. Cjenik s aktualnom i baznom cijenom izvezeš u CSV i XML za objavu po NN 132/2026." },
];
const RESTAURANT = [
  "Novi račun odmah mijenja trošak porcije i maržu",
  "Jela ispod ciljane marže vidiš danas, ne na kraju mjeseca",
  "Prijedlog cijene za tvoj ciljani food cost",
  "Tablica alergena za goste, spremna za ispis",
  "Inventura koja manjak pokaže u eurima",
];
const HOTEL = [
  "Restoran, bar, doručak i room service, svaki sa svojim brojkama",
  "Trošak doručka po gostu, uz budžet",
  "Banket: trošak, marža i cijena po osobi za ponudu",
  "HACCP temperature i prijem robe, dnevni list za inspekciju",
  "Zalihe po prodajnom mjestu, s minimalnim količinama",
];

type Cell = true | false | string;
const COMPARE: { row: string; h: Cell; s: Cell; e: Cell }[] = [
  { row: "Koliko košta za početak", h: "0 €, bez kartice", s: "obično do 30 € mj.", e: "cijena na upit, nakon demo poziva" },
  { row: "Cijene javno na stranici", h: true, s: "uglavnom", e: "rijetko" },
  { row: "Probaš na primjeru, bez prijave", h: true, s: false, e: false },
  { row: "Restoran, bar, doručak i room service odvojeno", h: true, s: false, e: true },
  { row: "Hrvatski eRačun (UBL 2.1 XML)", h: true, s: "rijetko", e: "uz integraciju" },
  { row: "Normativi s prinosom i alergenima", h: true, s: true, e: true },
  { row: "Zakonski cjenik po NN 132/2026 (CSV/XML)", h: true, s: false, e: false },
  { row: "Doručak po gostu i banketi", h: true, s: false, e: true },
  { row: "HACCP temperature i prijem robe", h: true, s: "ponekad", e: "djelomično" },
  { row: "iPhone, Android i računalo", h: true, s: "često samo jedno", e: true },
  { row: "Kreneš raditi", h: "isti dan", s: "isti dan", e: "za nekoliko tjedana" },
];
const cell = (c: Cell, strong = false) =>
  c === true ? <Check size={17} strokeWidth={1.6} className={`mx-auto ${strong ? "text-forest" : "text-stoneink"}`} aria-label="da" /> : c === false ? <span className="text-muted" aria-label="ne">—</span> : <span className={strong ? "font-semibold text-forest" : "text-stoneink"}>{c}</span>;

const FAQ = [
  { q: "Moram li ostaviti karticu?", a: "Ne. Besplatni paket radi bez kartice i bez roka. Plaćeni paket otkazuješ kad hoćeš, u Postavkama." },
  { q: "Što točno vidim u primjeru?", a: "Dva izmišljena objekta, Bistro Vala i Hotel Vidikovac, s jelovnikom, dobavljačima, eRačunima, skladištem i HACCP evidencijom. Sve radi kao u pravom objektu. Kad želiš krenuti sa svojim podacima, jednim klikom dobiješ prazan prostor." },
  { q: "Gdje su mi podaci i tko ih vidi?", a: "Bez prijave podaci ostaju u tvom pregledniku i možeš ih preuzeti kao sigurnosnu kopiju. S korisničkim računom spremaju se u bazu u EU, odvojeno po organizaciji." },
  { q: "Moram li mijenjati kasu?", a: "Ne. Horevio ne dira kasu ni fiskalizaciju. Za analizu zarade i prodaje po jelu upišeš koliko si porcija prodao u zadnjih 30 dana. Izravno povezivanje s kasama za sada ne postoji." },
  { q: "Imam hotel s više prodajnih mjesta. Je li ovo za mene?", a: "Da. Paket Hotel pokriva do četiri prodajna mjesta, recimo restoran, bar, doručak i room service. Namirnice i cijene su zajedničke, a food cost, zalihe i cjenik vidiš za svako mjesto posebno." },
  { q: "Mogu li cjenik odmah objaviti po NN 132/2026?", a: "Horevio složi CSV (UTF-8, točka-zarez) i XML s nazivom usluge, aktualnom i baznom cijenom, a naziv datoteke iz OIB-a i oznake prodajnog mjesta. Prije prve objave strukturu usporedi s Pravilnikom o načinu objave cjenika." },
  { q: "Radi li kad u kuhinji nema signala?", a: "Da. Instaliraš je na početni zaslon i otvara se i bez mreže. Za čitanje fotografije računa i sinkronizaciju treba internet." },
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
          <div className="flex items-center gap-1 md:gap-2">
            <ThemeToggle />
            <button className="btn-quiet px-2 text-[13.5px] md:px-3" onClick={() => navigate("/prijava")}>Prijava</button>
            <button className="btn-primary px-3.5 py-2 md:px-4" onClick={() => navigate("/app")}><span className="hidden sm:inline">Otvori aplikaciju</span><span className="sm:hidden">Aplikacija</span></button>
          </div>
        </div>
      </header>

      <section className={`${wrap} grid gap-14 pb-20 pt-14 md:pb-28 md:pt-24 lg:grid-cols-12 lg:gap-10`}>
        <div className="lg:col-span-7 lg:pr-6">
          <h1 className="display animate-rise text-[50px] leading-[0.98] md:text-[72px] xl:text-[76px]">
            Vidi poskupljenje prije nego ti <em className="whitespace-nowrap italic text-forest">pojede maržu.</em>
          </h1>
          <p className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-stoneink md:text-[18px]">
            Dobavljač digne cijenu bez najave, a ti to primijetiš tek kad na kraju mjeseca fali novca. Učitaj eRačun i odmah vidiš koja su jela pogođena i koliko ti po porciji ostaje.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Segmented value={kind} onChange={setKind} items={[{ id: "demo-restoran", label: "Restoran" }, { id: "demo-hotel", label: "Hotel" }]} />
              <button className="btn-primary whitespace-nowrap px-5 py-3 text-[15px]" onClick={() => startDemo(kind)}>Probaj odmah <ArrowRight size={16} strokeWidth={1.75} /></button>
            </div>
            <button className="btn-quiet whitespace-nowrap text-[15px]" onClick={startOwn}>Unesi svoje podatke <ArrowRight size={15} strokeWidth={1.75} /></button>
          </div>
          <dl className="mt-14 grid max-w-xl grid-cols-3 border-t border-line text-[13px]">
            {[["Bez registracije", "primjer se otvara odmah"], ["0 € za početak", "bez kartice i bez roka"], ["Mobitel i računalo", "iPhone, Android, PC"]].map(([a, b], i) => (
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
          <h2 className="display text-[40px] leading-[1.02] md:col-span-7 md:text-[56px]">Sve između dobavljača i tanjura. Bez Excela.</h2>
          <p className="max-w-md self-end text-[16px] leading-relaxed text-stoneink md:col-span-5">Normativi, skladište, doručak, banketi, HACCP i zakonski cjenik na jednom mjestu. Za jednu konobu ili hotel s četiri prodajna mjesta.</p>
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
          {[{ title: "Restorani", items: RESTAURANT, demo: "demo-restoran" as const, link: "Pogledaj primjer restorana" }, { title: "Hoteli", items: HOTEL, demo: "demo-hotel" as const, link: "Pogledaj primjer hotela" }].map((g, gi) => (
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
          {[["Učitaš račun.", "XML eRačun, fotografija ili PDF."], ["Vidiš što je poskupjelo.", "Svako pogođeno jelo: stari i novi food cost, nova marža."], ["Odlučiš na vrijeme.", "Nova cijena, manja porcija ili drugi dobavljač, prije nego izgubiš novac."]].map(([t, d], i) => (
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
          <h2 className="display text-[40px] leading-[1.02] md:col-span-6 md:text-[56px]">Usporedi prije nego platiš.</h2>
          <p className="max-w-md self-end text-[16px] leading-relaxed text-stoneink md:col-span-6">Aplikacije za jednu kuhinju ne znaju za doručak, bankete ni četiri prodajna mjesta. Veliki sustavi traže demo poziv, ugovor i tjedne uvođenja. Rasponi su okvirni.</p>
        </div>
        <div className="no-scrollbar mt-14 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-ink">
                <th className="py-4 pr-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted" />
                <th className="w-[22%] border-x border-t border-line bg-paper px-4 py-4 text-center font-serif text-[20px] font-medium text-forest">Horevio</th>
                <th className="w-[22%] px-4 py-4 text-center text-[13px] font-semibold text-stoneink">Aplikacije za jednu kuhinju</th>
                <th className="w-[22%] px-4 py-4 text-center text-[13px] font-semibold text-stoneink">Veliki sustavi za hotele i grupe</th>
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

      <section id="cijene" className="scroll-mt-20 border-t border-line bg-band py-24 md:py-32">
        <div className={wrap}>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="display text-[40px] leading-[1.02] md:text-[56px]">Cijene su ovdje, ne iza demo poziva.</h2>
              <p className="mt-4 max-w-md text-[16px] leading-relaxed text-stoneink">Nema ugovora ni troška uvođenja. Paket mijenjaš ili otkazuješ sam, u Postavkama.</p>
            </div>
            <Segmented value={yearly ? "y" : "m"} onChange={(v) => setYearly(v === "y")} items={[{ id: "m", label: "Mjesečno" }, { id: "y", label: <>Godišnje <span className={yearly ? "text-forest-200" : "text-positive"}>−17 %</span></> }]} />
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
                  <div className="mt-2 h-5 text-[12.5px] text-positive">{yearly && p.id !== "free" ? `${eur(p.yearly / 12)} mjesečno, dva mjeseca besplatno` : ""}</div>
                  <ul className="mt-6 flex-1 border-t border-line text-[14px] text-ink">
                    {p.features.map((i) => <li key={i} className="flex gap-3 border-b border-line py-3"><Check size={15} strokeWidth={1.6} className="mt-0.5 shrink-0 text-forest" /> {i}</li>)}
                  </ul>
                  <button className={`mt-8 w-full py-3 ${featured ? "btn-primary" : "btn-ghost"}`} onClick={p.id === "free" ? startOwn : () => startDemo(p.id === "hotel" ? "demo-hotel" : "demo-restoran")}>{p.id === "free" ? "Kreni besplatno" : "Probaj na primjeru"}</button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="pitanja" className={`${wrap} grid scroll-mt-20 gap-10 py-24 md:grid-cols-12 md:py-32`}>
        <div className="md:col-span-4">
          <h2 className="display text-[40px] leading-[1.02] md:text-[56px]">Česta pitanja</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-stoneink">Ono što vlasnici i chefovi pitaju prije nego krenu.</p>
        </div>
        <div className="md:col-span-8"><Accordion items={FAQ} /></div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className={`${wrap} flex flex-col items-start justify-between gap-8 py-20 md:flex-row md:items-end md:py-24`}>
          <div>
            <h2 className="display max-w-2xl text-[38px] leading-[1.04] md:text-[52px]">Probaj na primjeru. Odluči sam.</h2>
            <p className="mt-4 text-[16px] text-stoneink">Četiri vođena koraka na izmišljenom restoranu ili hotelu. Bez registracije i bez kartice.</p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button className="btn-primary px-5 py-3" onClick={() => startDemo("demo-restoran")}>Primjer restorana</button>
            <button className="btn-ghost px-5 py-3" onClick={() => startDemo("demo-hotel")}>Primjer hotela</button>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className={`${wrap} flex flex-col justify-between gap-6 py-10 text-[13px] text-stoneink md:flex-row md:items-center`}>
          <div className="flex items-center gap-4"><Logo size={22} /><span className="hidden text-muted md:inline">Food cost, normativi i skladište za restorane i hotele</span></div>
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
