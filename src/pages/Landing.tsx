import { ArrowRight, Building2, Check, ChefHat, Coffee, FileCode2, Minus, PartyPopper, ScanLine, ShieldCheck, Smartphone, Sparkles, ThermometerSnowflake, TrendingUp, UtensilsCrossed, Wheat } from "lucide-react";
import { useState, type ReactNode } from "react";
import { navigate } from "../router";
import { Logo } from "../components/Logo";
import { Accordion } from "../components/ui";
import { useStore } from "../store";
import { PLANS, FC_AMBER, FC_GREEN } from "../lib/constants";
import { netPrice, suggestedPrice } from "../lib/calc";
import { eur, pct } from "../lib/format";

const PRESETS = [
  { name: "Brancin s blitvom", price: 24, cost: 6.46, vat: 13 },
  { name: "Rižoto sa škampima", price: 22, cost: 6.05, vat: 13 },
  { name: "Aperitiv spritz", price: 8, cost: 1.66, vat: 25 },
];

function Gauge({ value }: { value: number }) {
  const v = Math.max(0, Math.min(60, value));
  const angle = Math.PI * (1 - v / 60);
  const r = 80, cx = 100, cy = 96;
  const x = cx + r * Math.cos(angle), y = cy - r * Math.sin(angle);
  const color = value <= FC_GREEN ? "#10b981" : value <= FC_AMBER ? "#f59e0b" : "#f43f5e";
  const arc = (from: number, to: number) => {
    const a1 = Math.PI * (1 - from / 60), a2 = Math.PI * (1 - to / 60);
    return `M ${cx + r * Math.cos(a1)} ${cy - r * Math.sin(a1)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a2)} ${cy - r * Math.sin(a2)}`;
  };
  return (
    <svg viewBox="0 0 200 110" className="w-full max-w-[260px]" aria-label={`Food cost ${value.toFixed(1)} %`}>
      <path d={arc(0, FC_GREEN)} stroke="#d1fae5" strokeWidth="14" fill="none" />
      <path d={arc(FC_GREEN, FC_AMBER)} stroke="#fef3c7" strokeWidth="14" fill="none" />
      <path d={arc(FC_AMBER, 60)} stroke="#ffe4e6" strokeWidth="14" fill="none" />
      <line x1={cx} y1={cy} x2={x} y2={y} stroke={color} strokeWidth="4" strokeLinecap="round" style={{ transition: "all .4s ease" }} />
      <circle cx={cx} cy={cy} r="7" fill={color} />
    </svg>
  );
}

function LiveWidget() {
  const [preset, setPreset] = useState(0);
  const [price, setPrice] = useState(PRESETS[0].price);
  const [change, setChange] = useState(0);
  const p = PRESETS[preset];
  const cost = p.cost * (1 + change / 100);
  const net = netPrice(price, p.vat);
  const fc = (cost / net) * 100;
  const margin = net - cost;
  const sugg = suggestedPrice(cost, 30, p.vat);
  const color = fc <= FC_GREEN ? "text-emerald-600" : fc <= FC_AMBER ? "text-amber-600" : "text-rose-600";
  return (
    <div className="relative rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-30px_rgba(11,59,60,0.45)] ring-1 ring-slate-200/70">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Uživo · food cost</div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> interaktivno</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {PRESETS.map((x, i) => (
          <button key={x.name} onClick={() => { setPreset(i); setPrice(x.price); setChange(0); }} className={`rounded-full px-3 py-1 text-xs font-medium transition ${i === preset ? "bg-teal-deep text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{x.name}</button>
        ))}
      </div>
      <div className="mt-4 flex flex-col items-center">
        <Gauge value={fc} />
        <div className={`-mt-3 text-4xl font-semibold tabular-nums tracking-tight ${color}`}>{pct(fc)}</div>
        <div className="text-xs text-slate-500">food cost · cilj 30 %</div>
      </div>
      <div className="mt-5 space-y-4">
        <label className="block">
          <div className="flex justify-between text-xs font-medium text-slate-500"><span>Prodajna cijena</span><span className="tabular-nums text-ink">{eur(price)}</span></div>
          <input type="range" min={Math.round(p.price * 0.6)} max={Math.round(p.price * 1.5)} step={0.5} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full accent-[#0B3B3C]" />
        </label>
        <label className="block">
          <div className="flex justify-between text-xs font-medium text-slate-500"><span>Poskupljenje dobavljača</span><span className={`tabular-nums ${change > 0 ? "text-rose-600" : "text-ink"}`}>{change > 0 ? "+" : ""}{change} %</span></div>
          <input type="range" min={-20} max={50} step={1} value={change} onChange={(e) => setChange(Number(e.target.value))} className="w-full accent-[#0B3B3C]" />
        </label>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-50 p-2.5"><div className="text-[10px] uppercase text-slate-500">Trošak</div><div className="text-sm font-semibold tabular-nums">{eur(cost)}</div></div>
        <div className="rounded-xl bg-slate-50 p-2.5"><div className="text-[10px] uppercase text-slate-500">Marža</div><div className="text-sm font-semibold tabular-nums">{eur(margin)}</div></div>
        <div className="rounded-xl bg-teal-soft p-2.5"><div className="text-[10px] uppercase text-teal-deep/70">Prijedlog</div><div className="text-sm font-semibold tabular-nums text-teal-deep">{eur(sugg)}</div></div>
      </div>
      <div className="mt-3 text-center text-[11px] text-slate-400">Fiktivni primjer · cijena s PDV-om {p.vat} %</div>
    </div>
  );
}

const RESTAURANT: { icon: ReactNode; t: string; d: string }[] = [
  { icon: <FileCode2 size={20} />, t: "eRačun XML i foto računa", d: "UBL 2.1 račun ili fotografija postaje nova nabavna cijena. Bez prepisivanja." },
  { icon: <ChefHat size={20} />, t: "Normativi s prinosom", d: "Neto količina i prinos nakon čišćenja daju stvarni trošak porcije i maržu." },
  { icon: <TrendingUp size={20} />, t: "Menu engineering i „Što ako?”", d: "Zvijezde, radni konji, zagonetke i psi. Poskupljenje i nova cijena u sekundi." },
  { icon: <Wheat size={20} />, t: "Alergeni", d: "14 EU alergena po namirnici, jela ih nasljeđuju. Matrica za goste za ispis." },
];
const HOTEL: { icon: ReactNode; t: string; d: string }[] = [
  { icon: <Building2 size={20} />, t: "4 prodajna mjesta", d: "Restoran, bar, doručak i room service, svako sa svojim food costom." },
  { icon: <Coffee size={20} />, t: "Doručak po gostu", d: "Švedski stol, broj gostiju i budžet. Trošak po gostu i za cijeli mjesec." },
  { icon: <PartyPopper size={20} />, t: "Banketi i grupe", d: "Meni iz normativa, trošak, marža i prijedlog cijene po osobi." },
  { icon: <ThermometerSnowflake size={20} />, t: "HACCP i skladište", d: "Temperature, prijem robe, zalihe po mjestu i inventura s razlikom u eurima." },
];

type Cell = true | false | string;
const COMPARE: { row: string; h: Cell; s: Cell; e: Cell }[] = [
  { row: "Početna cijena", h: "0 €, bez kartice", s: "obično 15–30 €/mj.", e: "obično 200 €+/mj. i uvođenje" },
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
  c === true ? <Check size={18} className={strong ? "mx-auto text-emerald-500" : "mx-auto text-emerald-600"} /> : c === false ? <Minus size={18} className="mx-auto text-slate-300" /> : <span className={strong ? "font-semibold" : "text-slate-600"}>{c}</span>;

const FAQ = [
  { q: "Trebam li karticu za početak?", a: "Ne. Besplatni paket radi bez kartice i bez vremenskog ograničenja. Plaćeni paketi se mogu otkazati u svakom trenutku." },
  { q: "Što je simulacija?", a: "Dva potpuno izmišljena objekta, Bistro Vala i Hotel Vidikovac, s jelovnikom, dobavljačima, računima i HACCP evidencijom. Sve funkcije rade, a vlastiti podaci ostaju odvojeni. Jednim klikom prelazite na prazan radni prostor." },
  { q: "Gdje se spremaju podaci?", a: "Bez prijave podaci ostaju u vašem pregledniku i mogu se preuzeti kao JSON kopija. Uz korisnički račun spremaju se u bazu u EU (Supabase) sa zaštitom po organizaciji." },
  { q: "Radi li uz moju kasu?", a: "Horevio ne ovisi o kasi. Prodaja po jelu upisuje se kao broj porcija u 30 dana i koristi za menu engineering. Izravne veze s kasama su u planu." },
  { q: "Je li cjenik spreman za objavu po NN 132/2026?", a: "Horevio izrađuje CSV (UTF-8, točka-zarez) i XML s nazivom usluge, aktualnom i baznom cijenom, s nazivom datoteke iz OIB-a i oznake prodajnog mjesta. Strukturu prije objave usporedite s Pravilnikom o načinu objave cjenika." },
  { q: "Radi li bez interneta?", a: "Aplikacija se instalira na početni zaslon i otvara se i bez mreže. Uvoz fotografije računa i sinkronizacija trebaju internet." },
];

export default function Landing() {
  const { switchWorkspace, leaveDemo } = useStore();
  const [yearly, setYearly] = useState(false);
  const startDemo = (k: "demo-restoran" | "demo-hotel") => { switchWorkspace(k); navigate("/app"); };
  const startOwn = () => { leaveDemo(); navigate("/app"); };

  return (
    <div className="min-h-screen overflow-x-hidden bg-alabaster">
      <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-alabaster/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 md:px-8">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#funkcije" className="hover:text-ink">Funkcije</a>
            <a href="#usporedba" className="hover:text-ink">Usporedba</a>
            <a href="#cijene" className="hover:text-ink">Cijene</a>
            <a href="#pitanja" className="hover:text-ink">Pitanja</a>
          </nav>
          <button className="btn-primary" onClick={() => navigate("/app")}>Otvori aplikaciju <ArrowRight size={16} /></button>
        </div>
      </header>

      <section className="relative">
        <div className="pointer-events-none absolute inset-0 -z-0 bg-[radial-gradient(ellipse_at_top_right,rgba(94,234,212,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(11,59,60,0.10),transparent_50%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-12 md:px-8 md:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-deep/15 bg-white px-3 py-1 text-xs font-medium text-teal-deep shadow-sm"><ShieldCheck size={14} /> Za restorane i male hotele u Hrvatskoj</div>
            <h1 className="mt-6 text-[42px] font-semibold leading-[1.04] tracking-tight text-ink md:text-6xl">
              Svaki račun dobavljača odmah u <span className="bg-gradient-to-r from-teal-deep to-teal-mid bg-clip-text text-transparent">cijeni porcije.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              eRačun i foto računa, normativi s prinosom, alergeni, skladište, HACCP i zakonski cjenik. Restoran, bar, doručak i room service u jednoj aplikaciji.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button className="btn-primary px-5 py-3.5 text-[15px]" onClick={() => startDemo("demo-restoran")}><UtensilsCrossed size={18} /> Pokreni simulaciju (Restoran)</button>
              <button className="btn-primary bg-teal-mid px-5 py-3.5 text-[15px]" onClick={() => startDemo("demo-hotel")}><Building2 size={18} /> Pokreni simulaciju (Hotel)</button>
              <button className="btn-ghost px-5 py-3.5 text-[15px]" onClick={startOwn}>Kreni sa svojim podacima <ArrowRight size={16} /></button>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5"><Check size={16} className="text-emerald-600" /> Isprobaj bez registracije</span>
              <span className="inline-flex items-center gap-1.5"><Check size={16} className="text-emerald-600" /> 0 €, bez kartice</span>
              <span className="inline-flex items-center gap-1.5"><Smartphone size={16} className="text-emerald-600" /> Android, iPhone, računalo</span>
            </div>
          </div>
          <LiveWidget />
        </div>
        <div className="border-y border-slate-200/70 bg-white/70">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-5 text-sm font-medium text-slate-500 md:justify-between md:px-8">
            {["eRačun UBL 2.1 · HRN EN 16931", "14 EU alergena", "Cjenik NN 132/2026", "HACCP evidencije", "PWA za svaki uređaj"].map((t) => <span key={t} className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-teal-mid" />{t}</span>)}
          </div>
        </div>
      </section>

      <section id="funkcije" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 md:px-8">
        <div className="max-w-2xl"><h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">Jedan alat za kuhinju, bar i hotel.</h2><p className="mt-3 text-slate-600">Isti normativi i cijene vrijede za svako prodajno mjesto. Pregled za sve ili za jedno.</p></div>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {[{ title: "Restorani", icon: <UtensilsCrossed size={18} />, items: RESTAURANT, demo: "demo-restoran" as const }, { title: "Hoteli", icon: <Building2 size={18} />, items: HOTEL, demo: "demo-hotel" as const }].map((g) => (
            <div key={g.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card md:p-8">
              <div className="flex items-center justify-between"><div className="inline-flex items-center gap-2 text-lg font-semibold text-ink"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-deep text-white">{g.icon}</span>{g.title}</div><button className="text-sm font-semibold text-teal-deep hover:underline" onClick={() => startDemo(g.demo)}>Simulacija →</button></div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {g.items.map((f) => <div key={f.t}><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-soft text-teal-deep">{f.icon}</div><h3 className="mt-3 font-semibold text-ink">{f.t}</h3><p className="mt-1 text-sm leading-relaxed text-slate-500">{f.d}</p></div>)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[{ n: "1", t: "Učitaj račun", d: "XML eRačun, fotografija ili PDF.", i: <ScanLine size={18} /> }, { n: "2", t: "Vidi utjecaj", d: "Pogođena jela mijenjaju boju: zeleno, žuto, crveno.", i: <TrendingUp size={18} /> }, { n: "3", t: "Odluči", d: "Prijedlog cijene, nova porcija ili zamjena namirnice.", i: <Sparkles size={18} /> }].map((s) => (
            <div key={s.n} className="flex items-start gap-4 rounded-2xl bg-teal-deep p-5 text-white"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">{s.i}</span><div><div className="font-semibold">{s.n}. {s.t}</div><div className="mt-0.5 text-sm text-white/70">{s.d}</div></div></div>
          ))}
        </div>
      </section>

      <section id="usporedba" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">Usporedba</h2>
          <p className="mt-3 text-slate-600">Gdje je Horevio u odnosu na tipične kategorije alata na tržištu.</p>
          <div className="mt-8 overflow-x-auto rounded-3xl border border-slate-200">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="bg-slate-50"><th className="p-4 text-left font-medium text-slate-500" /><th className="bg-teal-deep p-4 text-center font-semibold text-white">Horevio</th><th className="p-4 text-center font-semibold text-ink">Jednostavni alati za jednu kuhinju</th><th className="p-4 text-center font-semibold text-ink">Skupi hotelski ERP-ovi</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARE.map((r) => (
                  <tr key={r.row}><td className="p-4 font-medium text-ink">{r.row}</td><td className="bg-teal-soft/50 p-4 text-center text-teal-deep">{cell(r.h, true)}</td><td className="p-4 text-center">{cell(r.s)}</td><td className="p-4 text-center">{cell(r.e)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="cijene" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 md:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div><h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">Cijene</h2><p className="mt-3 text-slate-600">Bez ugovorne obveze. Paket se mijenja u Postavkama.</p></div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button onClick={() => setYearly(false)} className={`rounded-lg px-4 py-2 text-sm font-medium ${!yearly ? "bg-teal-deep text-white" : "text-slate-600"}`}>Mjesečno</button>
            <button onClick={() => setYearly(true)} className={`rounded-lg px-4 py-2 text-sm font-medium ${yearly ? "bg-teal-deep text-white" : "text-slate-600"}`}>Godišnje <span className={yearly ? "text-emerald-200" : "text-emerald-600"}>−17 %</span></button>
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => {
            const featured = p.id === "restoran";
            const price = yearly ? p.yearly : p.monthly;
            return (
              <div key={p.id} className={`relative flex flex-col rounded-3xl border bg-white p-7 ${featured ? "border-teal-deep shadow-2xl ring-1 ring-teal-deep" : "border-slate-200"}`}>
                {featured && <span className="absolute -top-3 left-7 rounded-full bg-teal-deep px-3 py-1 text-xs font-semibold text-white">Najčešći izbor</span>}
                <h3 className="font-semibold text-ink">{p.name}</h3>
                <div className="mt-1 text-sm text-slate-500">{p.tagline}</div>
                <div className="mt-5 flex items-baseline gap-1.5"><span className="text-4xl font-semibold tracking-tight text-ink">{eur(price).replace(",00", "")}</span><span className="text-sm text-slate-500">{p.id === "free" ? "bez kartice" : yearly ? "godišnje" : "mjesečno"}</span></div>
                {yearly && p.id !== "free" && <div className="mt-1 text-xs text-emerald-700">{eur(p.yearly / 12)} mjesečno, 2 mjeseca gratis</div>}
                <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-600">{p.features.map((i) => <li key={i} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-teal-deep" /> {i}</li>)}</ul>
                <button className={`mt-7 w-full ${featured ? "btn-primary" : "btn-ghost"}`} onClick={p.id === "free" ? startOwn : () => startDemo(p.id === "hotel" ? "demo-hotel" : "demo-restoran")}>{p.id === "free" ? "Kreni besplatno" : "Isprobaj u simulaciji"}</button>
              </div>
            );
          })}
        </div>
      </section>

      <section id="pitanja" className="mx-auto max-w-3xl scroll-mt-20 px-5 pb-20 md:px-8">
        <h2 className="mb-8 text-3xl font-semibold tracking-tight text-ink md:text-4xl">Česta pitanja</h2>
        <Accordion items={FAQ} />
      </section>

      <section className="px-5 pb-20 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[32px] bg-gradient-to-br from-teal-deep via-[#0E4A47] to-teal-mid p-8 text-white md:flex-row md:items-center md:p-12">
          <div><h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Isprobajte na izmišljenom objektu.</h2><p className="mt-2 text-white/70">Četiri vođena scenarija, bez registracije.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button className="btn bg-white px-5 py-3 text-teal-deep hover:bg-teal-soft" onClick={() => startDemo("demo-restoran")}>Simulacija: restoran</button>
            <button className="btn border border-white/30 px-5 py-3 text-white hover:bg-white/10" onClick={() => startDemo("demo-hotel")}>Simulacija: hotel</button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/70">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-5 py-8 text-sm text-slate-500 md:flex-row md:px-8">
          <span>Horevio · food cost i back-office za HoReCa</span>
          <div className="flex gap-5">
            <button className="hover:text-ink" onClick={() => navigate("/uvjeti")}>Uvjeti korištenja</button>
            <button className="hover:text-ink" onClick={() => navigate("/privatnost")}>Politika privatnosti</button>
            <button className="hover:text-ink" onClick={() => navigate("/app")}>Aplikacija</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
