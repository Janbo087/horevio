import { ArrowRight, Check, ChefHat, Coffee, FileCode2, FileSpreadsheet, Hotel, ShieldCheck, Smartphone, Wheat } from "lucide-react";
import type { ReactNode } from "react";
import { navigate } from "../router";
import { Logo } from "../components/Logo";

const FEATURES: { icon: ReactNode; title: string; text: string }[] = [
  { icon: <FileCode2 size={20} />, title: "eRačun XML", text: "UBL 2.1 račun dobavljača u nekoliko sekundi postaje nova nabavna cijena. Bez prepisivanja." },
  { icon: <ChefHat size={20} />, title: "Normativi s prinosom", text: "Neto količina i prinos nakon čišćenja daju stvarni trošak porcije, food cost i maržu." },
  { icon: <Wheat size={20} />, title: "Alergeni", text: "14 EU alergena upišete jednom po namirnici. Jela ih nasljeđuju automatski." },
  { icon: <FileSpreadsheet size={20} />, title: "Cjenik NN 132/2026", text: "Aktualna i bazna cijena na jelovniku. CSV i XML cjenik za web jednim klikom." },
  { icon: <Hotel size={20} />, title: "Restoran, bar, doručak, room service", text: "Svako prodajno mjesto ima svoj food cost. Pregled za sve ili za jedno." },
  { icon: <Coffee size={20} />, title: "Doručak i otpad", text: "Trošak doručka po gostu prema budžetu. Otpad u eurima, po razlogu i mjestu." },
];

const PLANS = [
  { name: "Besplatno", price: "0 €", per: "bez kartice", items: ["1 prodajno mjesto", "Do 30 normativa", "eRačun XML uvoz", "Alergeni i CSV/XML cjenik"], cta: "Otvori aplikaciju", featured: false },
  { name: "Restoran", price: "9,90 €", per: "mjesečno", items: ["Neograničeno normativa", "Simulator „Što ako?”", "Povijest cijena dobavljača", "Otpad i izvještaji"], cta: "Otvori aplikaciju", featured: true },
  { name: "Hotel / više prodajnih mjesta", price: "24,90 €", per: "mjesečno", items: ["Restoran, bar, doručak, room service", "Trošak doručka po gostu", "Cjenik po prodajnom mjestu", "Više korisnika"], cta: "Otvori aplikaciju", featured: false },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-alabaster">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <Logo />
        <button className="btn-primary" onClick={() => navigate("/")}>Otvori aplikaciju <ArrowRight size={16} /></button>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:px-8 md:pt-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-deep/15 bg-white px-3 py-1 text-xs font-medium text-teal-deep">
            <ShieldCheck size={14} /> Za restorane i male hotele u Hrvatskoj
          </div>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-ink md:text-6xl">
            Food cost za cijelu kuću, <span className="text-teal-deep">ne samo za jednu kuhinju.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            eRačun XML, normativi s prinosom, alergeni i zakonski cjenik po NN 132/2026. Restoran, bar, doručak i room service na jednom mjestu. Radi na Androidu, iPhoneu i računalu.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button className="btn-primary px-6 py-3.5 text-base" onClick={() => navigate("/")}>Otvori aplikaciju <ArrowRight size={18} /></button>
            <a href="#cijene" className="btn-ghost px-6 py-3.5 text-base">Cijene</a>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5"><Check size={16} className="text-emerald-600" /> Početak 0 €, bez kartice</span>
            <span className="inline-flex items-center gap-1.5"><Smartphone size={16} className="text-emerald-600" /> Instalira se kao aplikacija</span>
            <span className="inline-flex items-center gap-1.5"><Check size={16} className="text-emerald-600" /> Uz bilo koju kasu</span>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200/70 bg-white">
        <div className="mx-auto grid max-w-6xl gap-px bg-slate-100 md:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-soft text-teal-deep">{f.icon}</div>
              <h3 className="mt-4 font-semibold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <div className="grid gap-4 rounded-3xl bg-teal-deep p-8 text-white md:grid-cols-3 md:p-10">
          <div className="md:col-span-1">
            <h2 className="text-2xl font-semibold tracking-tight">Usporedba s aplikacijama za jednu kuhinju</h2>
          </div>
          <ul className="grid gap-3 text-sm text-white/80 sm:grid-cols-2 md:col-span-2">
            {["Više prodajnih mjesta, uključujući doručak i room service", "Uvoz hrvatskog eRačuna iz XML-a, bez pogađanja s fotografije", "Alergeni naslijeđeni iz namirnica", "Bazna cijena i CSV/XML cjenik po NN 132/2026", "Android, iPhone i računalo, bez instalacije iz trgovine", "Besplatan početak bez kartice"].map((t) => (
              <li key={t} className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-emerald-300" /> {t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="cijene" className="mx-auto max-w-6xl px-5 pb-20 md:px-8">
        <h2 className="text-3xl font-semibold tracking-tight text-ink">Cijene</h2>
        <p className="mt-2 text-slate-500">Besplatni paket radi odmah. Plaćeni paketi stižu s korisničkim računima.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className={`flex flex-col rounded-3xl border p-7 ${p.featured ? "border-teal-deep bg-white shadow-xl ring-1 ring-teal-deep" : "border-slate-200 bg-white"}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-ink">{p.name}</h3>
                {p.featured && <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-xs font-semibold text-teal-deep">Najčešći izbor</span>}
              </div>
              <div className="mt-5 flex items-baseline gap-1.5"><span className="text-4xl font-semibold tracking-tight text-ink">{p.price}</span><span className="text-sm text-slate-500">{p.per}</span></div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-600">
                {p.items.map((i) => <li key={i} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-teal-deep" /> {i}</li>)}
              </ul>
              <button className={`mt-7 w-full ${p.featured ? "btn-primary" : "btn-ghost"}`} onClick={() => navigate("/")}>{p.cta}</button>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200/70">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-5 py-8 text-sm text-slate-400 md:flex-row md:px-8">
          <span>Horevio · HoReCa back-office</span>
          <span>Podaci ostaju u vašem pregledniku dok ne odaberete drugačije.</span>
        </div>
      </footer>
    </div>
  );
}
