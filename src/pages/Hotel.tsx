import { CalendarDays, Coffee, FileText, PartyPopper, Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { useStore } from "../store";
import type { Banquet, Outlet, WasteReason } from "../lib/types";
import { WASTE_LABEL, WASTE_REASONS } from "../lib/constants";
import { banquetQuote, breakfastTotals } from "../lib/calc";
import { eur, hrDate, localTodayIso, pct, qty, uid, daysAgoIso } from "../lib/format";
import { Card, Empty, Field, NumInput, OutletSelect, PageHeader, PrintSheet, SectionTitle, Tabs } from "../components/ui";
import { scrollToId, useTour } from "../components/useTour";

function BreakfastCalc() {
  const { state, update, prices } = useStore();
  const b = state.breakfast;
  const t = breakfastTotals(b, prices);
  const byId = new Map(state.ingredients.map((i) => [i.id, i]));
  const setB = (patch: Partial<typeof b>) => update((s) => ({ ...s, breakfast: { ...s.breakfast, ...patch } }));
  const setItem = (idx: number, patch: Partial<(typeof b.items)[number]>) => setB({ items: b.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) });
  const usage = b.budgetPerGuest ? (t.perGuest / b.budgetPerGuest) * 100 : 0;
  const rows = b.items.map((it) => ({ it, cost: it.qtyPerGuest * (prices.get(it.ingredientId) ?? 0) })).sort((a, c) => c.cost - a.cost);
  const top = rows.slice(0, 3);

  return (
    <Card>
      <div id="dorucak" className="scroll-mt-48" />
      <SectionTitle icon={<Coffee size={18} />} title="Trošak doručka po gostu" />
      <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Broj gostiju"><NumInput value={b.guests} step="1" min={0} onChange={(n) => setB({ guests: Math.max(0, Math.round(n)) })} /></Field>
            <Field label="Budžet po gostu (€)"><NumInput value={b.budgetPerGuest} min={0} onChange={(n) => setB({ budgetPerGuest: n })} /></Field>
          </div>
          <div className="mb-2 mt-5 flex items-center justify-between">
            <div className="label mb-0">Švedski stol (količina po gostu)</div>
            <button className="btn-ghost py-1.5" disabled={!state.ingredients.length} onClick={() => setB({ items: [...b.items, { ingredientId: state.ingredients[0].id, qtyPerGuest: 0 }] })}><Plus size={14} /> Stavka</button>
          </div>
          <div className="space-y-2">
            {b.items.map((it, idx) => {
              const ing = byId.get(it.ingredientId);
              return (
                <div key={idx} className="grid grid-cols-12 items-center gap-2">
                  <select className="input col-span-6" value={it.ingredientId} onChange={(e) => setItem(idx, { ingredientId: e.target.value })} aria-label="Namirnica">{state.ingredients.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select>
                  <div className="col-span-3 flex items-center gap-1"><NumInput value={it.qtyPerGuest} step="0.001" min={0} onChange={(n) => setItem(idx, { qtyPerGuest: n })} aria-label="Količina po gostu" /><span className="w-7 text-xs text-slate-400">{ing?.unit}</span></div>
                  <div className="col-span-2 text-right text-sm font-semibold tabular-nums">{eur(it.qtyPerGuest * (prices.get(it.ingredientId) ?? 0))}</div>
                  <button className="col-span-1 justify-self-end rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => setB({ items: b.items.filter((_, i) => i !== idx) })} aria-label="Ukloni"><Trash2 size={16} /></button>
                </div>
              );
            })}
            {!b.items.length && <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Dodajte stavke švedskog stola.</div>}
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-teal-deep to-[#0E4A47] p-5 text-white">
          <div>
            <div className="text-xs uppercase tracking-wide text-white/60">Po gostu</div>
            <div className="mt-1 text-5xl font-semibold tabular-nums tracking-tight">{eur(t.perGuest)}</div>
            <div className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${t.overBudget ? "bg-rose-400/25 text-rose-100" : "bg-emerald-400/25 text-emerald-100"}`}>{t.overBudget ? `${eur(t.diff)} iznad budžeta` : `${eur(-t.diff)} ispod budžeta`}</div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15"><div className={`h-full rounded-full transition-all duration-700 ${t.overBudget ? "bg-rose-400" : "bg-emerald-400"}`} style={{ width: `${Math.min(100, usage)}%` }} /></div>
            <div className="mt-1 text-[11px] text-white/50">{Math.round(usage)} % budžeta od {eur(b.budgetPerGuest)}</div>
            {top.length > 0 && (
              <div className="mt-5 space-y-1.5 text-sm">
                <div className="text-[11px] uppercase tracking-wide text-white/50">Najveći trošak</div>
                {top.map(({ it, cost }) => <div key={it.ingredientId} className="flex justify-between text-white/85"><span>{byId.get(it.ingredientId)?.name}</span><span className="tabular-nums">{eur(cost)}</span></div>)}
              </div>
            )}
          </div>
          <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-4">
            <div className="flex items-center gap-2 text-sm text-white/70"><Users size={16} /> {b.guests} gostiju</div>
            <div className="text-right"><div className="text-[11px] uppercase tracking-wide text-white/50">Ukupno za dan</div><div className="text-2xl font-semibold tabular-nums">{eur(t.total)}</div><div className="text-[11px] text-white/50">mjesečno ≈ {eur(t.total * 30)}</div></div>
          </div>
        </div>
      </div>
    </Card>
  );
}

const blankBanquet = (): Banquet => ({ id: "", name: "Novi događaj", date: daysAgoIso(-14), guests: 50, items: [], pricePerPerson: 35, extraCostPerPerson: 3, vat: 13, note: "" });

function Banketi() {
  const { state, update, prices, toast } = useStore();
  const [selId, setSelId] = useState<string | null>(state.banquets[0]?.id ?? null);
  const [offer, setOffer] = useState(false);
  const b = state.banquets.find((x) => x.id === selId) ?? null;
  const target = state.settings.targetFoodCost;
  const byDish = new Map(state.dishes.map((d) => [d.id, d]));
  const setB = (patch: Partial<Banquet>) => b && update((s) => ({ ...s, banquets: s.banquets.map((x) => (x.id === b.id ? { ...x, ...patch } : x)) }));
  const add = () => {
    const nb = { ...blankBanquet(), id: uid() };
    update((s) => ({ ...s, banquets: [nb, ...s.banquets] }));
    setSelId(nb.id);
  };
  const q = b ? banquetQuote(b, state.dishes, prices, target) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)]">
      <Card>
        <SectionTitle icon={<CalendarDays size={18} />} title="Događaji" right={<button className="btn-ghost py-1.5" onClick={add}><Plus size={14} /> Novi</button>} />
        <div className="divide-y divide-slate-100">
          {state.banquets.map((x) => {
            const qq = banquetQuote(x, state.dishes, prices, target);
            return (
              <button key={x.id} onClick={() => setSelId(x.id)} className={`flex w-full items-center justify-between gap-3 px-5 py-3 text-left ${x.id === selId ? "bg-teal-soft/60" : "hover:bg-slate-50"}`}>
                <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{x.name}</div><div className="text-xs text-slate-400">{hrDate(x.date)} · {x.guests} osoba</div></div>
                <span className={`text-xs font-semibold tabular-nums ${qq.margin >= 0 ? "text-emerald-700" : "text-rose-600"}`}>{eur(qq.margin)}</span>
              </button>
            );
          })}
          {!state.banquets.length && <Empty icon={<PartyPopper size={20} />} title="Nema događaja" text="Kalkulacija za vjenčanja, krštenja, konferencije i grupe." action={<button className="btn-primary" onClick={add}><Plus size={16} /> Novi događaj</button>} />}
        </div>
      </Card>
      {b && q && (
        <Card>
          <SectionTitle icon={<PartyPopper size={18} />} title="Kalkulator banketa i grupa" right={
            <div className="flex gap-1">
              <button className="btn-ghost py-1.5" onClick={() => setOffer(true)}><FileText size={14} /> Prijedlog ponude</button>
              <button className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Obriši događaj" onClick={() => { if (confirm(`Obrisati "${b.name}"?`)) { update((s) => ({ ...s, banquets: s.banquets.filter((x) => x.id !== b.id) })); setSelId(null); toast("Događaj obrisan."); } }}><Trash2 size={16} /></button>
            </div>
          } />
          <div className="grid gap-6 p-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Naziv događaja" className="sm:col-span-2"><input className="input" value={b.name} onChange={(e) => setB({ name: e.target.value })} /></Field>
                <Field label="Datum"><input type="date" className="input" value={b.date} onChange={(e) => setB({ date: e.target.value })} /></Field>
                <Field label="Broj uzvanika"><NumInput value={b.guests} step="1" min={0} onChange={(n) => setB({ guests: Math.max(0, Math.round(n)) })} /></Field>
                <Field label="Cijena po osobi s PDV-om (€)"><NumInput value={b.pricePerPerson} min={0} onChange={(n) => setB({ pricePerPerson: n })} /></Field>
                <Field label="Ostali trošak po osobi (€)"><NumInput value={b.extraCostPerPerson} min={0} onChange={(n) => setB({ extraCostPerPerson: n })} /></Field>
              </div>
              <div className="mb-2 mt-5 flex items-center justify-between">
                <div className="label mb-0">Meni (porcija po osobi)</div>
                <button className="btn-ghost py-1.5" disabled={!state.dishes.length} onClick={() => setB({ items: [...b.items, { dishId: state.dishes[0].id, qtyPerGuest: 1 }] })}><Plus size={14} /> Jelo</button>
              </div>
              <div className="space-y-2">
                {b.items.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-2">
                    <select className="input col-span-7" value={it.dishId} onChange={(e) => setB({ items: b.items.map((x, i) => (i === idx ? { ...x, dishId: e.target.value } : x)) })} aria-label="Jelo">{state.dishes.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
                    <div className="col-span-4"><NumInput value={it.qtyPerGuest} step="0.25" min={0} onChange={(n) => setB({ items: b.items.map((x, i) => (i === idx ? { ...x, qtyPerGuest: n } : x)) })} aria-label="Porcija po osobi" /></div>
                    <button className="col-span-1 justify-self-end rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => setB({ items: b.items.filter((_, i) => i !== idx) })} aria-label="Ukloni"><Trash2 size={16} /></button>
                  </div>
                ))}
                {!b.items.length && <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Dodajte jela iz normativa.</div>}
              </div>
              <Field label="Napomena za ponudu" className="mt-4"><textarea className="input h-16" value={b.note ?? ""} onChange={(e) => setB({ note: e.target.value })} /></Field>
            </div>
            <div className="space-y-3">
              <div className="rounded-2xl bg-teal-deep p-5 text-white">
                <div className="text-xs uppercase tracking-wide text-white/60">Marža događaja</div>
                <div className={`mt-1 text-4xl font-semibold tabular-nums ${q.margin < 0 ? "text-rose-300" : ""}`}>{eur(q.margin)}</div>
                <div className="text-sm text-white/70">{pct(q.marginPct)} neto prihoda</div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><div className="text-[11px] text-white/50">Prihod s PDV-om</div><div className="font-semibold tabular-nums">{eur(q.revenueGross)}</div></div>
                  <div><div className="text-[11px] text-white/50">Prihod bez PDV-a</div><div className="font-semibold tabular-nums">{eur(q.revenueNet)}</div></div>
                  <div><div className="text-[11px] text-white/50">Ukupni trošak</div><div className="font-semibold tabular-nums">{eur(q.totalCost)}</div></div>
                  <div><div className="text-[11px] text-white/50">Food cost</div><div className="font-semibold tabular-nums">{pct(q.foodCostPct)}</div></div>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Hrana i piće po osobi</span><span className="font-semibold tabular-nums">{eur(q.foodCostPerPerson)}</span></div>
                <div className="mt-1 flex justify-between"><span className="text-slate-500">Ukupni trošak po osobi</span><span className="font-semibold tabular-nums">{eur(q.costPerPerson)}</span></div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-teal-soft px-3 py-2.5 text-teal-deep">
                  <span>Prijedlog cijene po osobi<br /><span className="text-[11px] opacity-70">food cost {pct(target, 0)} + ostali trošak</span></span>
                  <span className="text-xl font-bold tabular-nums">{eur(q.suggestedPerPerson)}</span>
                </div>
                <button className="btn-ghost mt-2 w-full" onClick={() => setB({ pricePerPerson: q.suggestedPerPerson })}>Primijeni prijedlog</button>
              </div>
            </div>
          </div>
          <PrintSheet open={offer} onClose={() => setOffer(false)} title="Prijedlog ponude">
            <div className="text-ink">
              <div className="border-b-2 border-ink pb-3"><div className="text-xs uppercase tracking-widest text-slate-500">Ponuda</div><div className="text-2xl font-bold">{b.name}</div><div className="text-sm text-slate-500">{state.settings.businessName} · {hrDate(b.date)} · {b.guests} osoba</div></div>
              <div className="mt-4 text-xs font-semibold uppercase text-slate-500">Meni</div>
              <ul className="mt-1 space-y-1 text-sm">{b.items.map((it, i) => <li key={i}>• {byDish.get(it.dishId)?.name}{it.qtyPerGuest !== 1 ? ` (${it.qtyPerGuest.toLocaleString("hr-HR")} porcije po osobi)` : ""}</li>)}</ul>
              {b.note && <p className="mt-4 text-sm">{b.note}</p>}
              <div className="mt-6 flex justify-between border-t border-slate-300 pt-3 text-sm"><span>Cijena po osobi (s PDV-om {b.vat} %)</span><b>{eur(b.pricePerPerson)}</b></div>
              <div className="mt-1 flex justify-between text-lg"><span>Ukupno za {b.guests} osoba</span><b>{eur(q.revenueGross)}</b></div>
            </div>
          </PrintSheet>
        </Card>
      )}
    </div>
  );
}

function WasteLog() {
  const { state, update, prices, outlet, outlets, outletLabel, toast } = useStore();
  const [f, setF] = useState({ outlet: ((outlet === "all" ? outlets[0]?.id : outlet) ?? "restoran") as Outlet, ingredientId: state.ingredients[0]?.id ?? "", qty: 0, reason: "priprema" as WasteReason, date: localTodayIso() });
  const byId = new Map(state.ingredients.map((i) => [i.id, i]));
  const ingredientId = byId.has(f.ingredientId) ? f.ingredientId : state.ingredients[0]?.id ?? "";
  const ing = byId.get(ingredientId);
  const cost = f.qty * (prices.get(ingredientId) ?? 0);
  const list = state.waste.filter((w) => outlet === "all" || w.outlet === outlet).sort((a, b) => b.date.localeCompare(a.date));
  const perOutlet = outlets.map((o) => ({ o, sum: state.waste.filter((w) => w.outlet === o.id).reduce((s, w) => s + w.cost, 0) }));
  const perReason = WASTE_REASONS.map((r) => ({ r, sum: list.filter((w) => w.reason === r.id).reduce((s, w) => s + w.cost, 0) }));
  const maxSum = Math.max(1, ...perOutlet.map((x) => x.sum));
  const add = () => {
    if (!ingredientId || f.qty <= 0) return;
    update((s) => ({ ...s, waste: [...s.waste, { id: uid(), ...f, ingredientId, cost: Math.round(cost * 100) / 100 }] }));
    toast(`Otpad upisan: ${eur(cost)}`);
    setF({ ...f, qty: 0 });
  };
  return (
    <Card>
      <SectionTitle icon={<Trash2 size={18} />} title="Otpad" right={<span className="text-sm font-semibold tabular-nums text-ink">{eur(list.reduce((s, w) => s + w.cost, 0))}</span>} />
      <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prodajno mjesto"><OutletSelect value={f.outlet} onChange={(v) => setF({ ...f, outlet: v as Outlet })} /></Field>
            <Field label="Datum"><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          </div>
          <Field label="Namirnica"><select className="input" value={ingredientId} onChange={(e) => setF({ ...f, ingredientId: e.target.value })}>{state.ingredients.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`Količina (${ing?.unit ?? ""})`}><NumInput value={f.qty} step="0.01" min={0} onChange={(n) => setF({ ...f, qty: n })} /></Field>
            <Field label="Razlog"><select className="input" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value as WasteReason })}>{WASTE_REASONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select></Field>
          </div>
          <button className="btn-primary w-full" disabled={!ingredientId || f.qty <= 0} onClick={add}><Plus size={16} /> Upiši otpad · {eur(cost)}</button>
          <div className="space-y-3 pt-3">
            {perOutlet.map(({ o, sum }) => (
              <div key={o.id}>
                <div className="flex justify-between text-sm"><span className="text-slate-600">{o.label}</span><span className="font-semibold tabular-nums">{eur(sum)}</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-500" style={{ width: `${(sum / maxSum) * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            {perReason.map(({ r, sum }) => <div key={r.id} className="rounded-xl bg-slate-50 px-3 py-2"><div className="text-[11px] text-slate-500">{r.label}</div><div className="text-sm font-semibold tabular-nums">{eur(sum)}</div></div>)}
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-100">
          {!list.length ? <Empty icon={<Trash2 size={20} />} title="Nema unosa" text="Upišite otpad čim nastane. Trošak se računa po trenutnoj nabavnoj cijeni." /> : (
            <div className="max-h-[520px] divide-y divide-slate-100 overflow-y-auto">
              {list.map((w) => (
                <div key={w.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">{byId.get(w.ingredientId)?.name ?? "Obrisana namirnica"} · {qty(w.qty)} {byId.get(w.ingredientId)?.unit}</div>
                    <div className="text-xs text-slate-400">{hrDate(w.date)} · {outletLabel(w.outlet)} · {WASTE_LABEL[w.reason]}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-semibold tabular-nums">{eur(w.cost)}</span>
                    <button className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => update((s) => ({ ...s, waste: s.waste.filter((x) => x.id !== w.id) }))} aria-label="Obriši unos"><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function HotelPage() {
  const { update, toast } = useStore();
  const [tab, setTab] = useState<"dorucak" | "banketi" | "otpad">("dorucak");
  useTour(3, () => {
    setTab("dorucak");
    update((s) => ({ ...s, breakfast: { ...s.breakfast, guests: 65 } }));
    toast("Doručak za 65 gostiju izračunat.");
    scrollToId("dorucak");
  });
  return (
    <>
      <PageHeader title="Doručak, banketi i otpad" subtitle="Trošak doručka po gostu, kalkulacija događaja i otpad po prodajnom mjestu." />
      <Tabs value={tab} onChange={setTab} items={[{ id: "dorucak", label: "Doručak", icon: <Coffee size={16} /> }, { id: "banketi", label: "Banketi i grupe", icon: <PartyPopper size={16} /> }, { id: "otpad", label: "Otpad", icon: <Trash2 size={16} /> }]} />
      {tab === "dorucak" && <BreakfastCalc />}
      {tab === "banketi" && <Banketi />}
      {tab === "otpad" && <WasteLog />}
    </>
  );
}
