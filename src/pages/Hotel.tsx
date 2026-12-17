import { Coffee, Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { useStore } from "../store";
import type { Outlet, WasteReason } from "../lib/types";
import { OUTLETS, OUTLET_LABEL, WASTE_LABEL, WASTE_REASONS } from "../lib/constants";
import { breakfastTotals } from "../lib/calc";
import { eur, hrDate, qty, todayIso, uid } from "../lib/format";
import { Card, Empty, Field, NumInput, PageHeader, SectionTitle } from "../components/ui";

function BreakfastCalc() {
  const { state, update, prices } = useStore();
  const b = state.breakfast;
  const t = breakfastTotals(b, prices);
  const byId = new Map(state.ingredients.map((i) => [i.id, i]));
  const setB = (patch: Partial<typeof b>) => update((s) => ({ ...s, breakfast: { ...s.breakfast, ...patch } }));
  const setItem = (idx: number, patch: Partial<(typeof b.items)[number]>) => setB({ items: b.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) });
  const usage = Math.min(100, b.budgetPerGuest ? (t.perGuest / b.budgetPerGuest) * 100 : 0);

  return (
    <Card>
      <SectionTitle icon={<Coffee size={18} />} title="Trošak doručka po gostu" />
      <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Broj gostiju"><NumInput value={b.guests} step="1" min={0} onChange={(n) => setB({ guests: Math.max(0, Math.round(n)) })} /></Field>
            <Field label="Ciljani budžet po gostu (€)"><NumInput value={b.budgetPerGuest} min={0} onChange={(n) => setB({ budgetPerGuest: n })} /></Field>
          </div>
          <div className="mt-5 mb-2 flex items-center justify-between">
            <div className="label mb-0">Stavke doručka (količina po gostu)</div>
            <button className="btn-ghost py-1.5" disabled={!state.ingredients.length} onClick={() => setB({ items: [...b.items, { ingredientId: state.ingredients[0].id, qtyPerGuest: 0 }] })}><Plus size={14} /> Stavka</button>
          </div>
          <div className="space-y-2">
            {b.items.map((it, idx) => {
              const ing = byId.get(it.ingredientId);
              return (
                <div key={idx} className="grid grid-cols-12 items-center gap-2">
                  <select className="input col-span-6" value={it.ingredientId} onChange={(e) => setItem(idx, { ingredientId: e.target.value })} aria-label="Namirnica">
                    {state.ingredients.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                  <div className="col-span-3 flex items-center gap-1"><NumInput value={it.qtyPerGuest} step="0.001" min={0} onChange={(n) => setItem(idx, { qtyPerGuest: n })} aria-label="Količina po gostu" /><span className="w-7 text-xs text-slate-400">{ing?.unit}</span></div>
                  <div className="col-span-2 text-right text-sm font-semibold tabular-nums">{eur(it.qtyPerGuest * (prices.get(it.ingredientId) ?? 0))}</div>
                  <button className="col-span-1 justify-self-end rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => setB({ items: b.items.filter((_, i) => i !== idx) })} aria-label="Ukloni"><Trash2 size={16} /></button>
                </div>
              );
            })}
            {!b.items.length && <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Dodajte stavke švedskog stola.</div>}
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-2xl bg-teal-deep p-5 text-white">
          <div>
            <div className="text-xs uppercase tracking-wide text-white/60">Po gostu</div>
            <div className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{eur(t.perGuest)}</div>
            <div className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${t.overBudget ? "bg-rose-400/20 text-rose-100" : "bg-emerald-400/20 text-emerald-100"}`}>
              {t.overBudget ? `${eur(t.diff)} iznad budžeta` : `${eur(-t.diff)} ispod budžeta`}
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15"><div className={`h-full rounded-full ${t.overBudget ? "bg-rose-400" : "bg-emerald-400"}`} style={{ width: `${usage}%` }} /></div>
            <div className="mt-1 text-[11px] text-white/50">{Math.round(usage)} % budžeta od {eur(b.budgetPerGuest)}</div>
          </div>
          <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-4">
            <div className="flex items-center gap-2 text-sm text-white/70"><Users size={16} /> {b.guests} gostiju</div>
            <div className="text-right"><div className="text-[11px] uppercase tracking-wide text-white/50">Ukupno</div><div className="text-xl font-semibold tabular-nums">{eur(t.total)}</div></div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function WasteLog() {
  const { state, update, prices, outlet, toast } = useStore();
  const [f, setF] = useState({ outlet: (outlet === "all" ? "restoran" : outlet) as Outlet, ingredientId: state.ingredients[0]?.id ?? "", qty: 0, reason: "priprema" as WasteReason, date: todayIso() });
  const byId = new Map(state.ingredients.map((i) => [i.id, i]));
  if (!byId.has(f.ingredientId) && state.ingredients[0]) f.ingredientId = state.ingredients[0].id;
  const ing = byId.get(f.ingredientId);
  const cost = f.qty * (prices.get(f.ingredientId) ?? 0);
  const list = state.waste.filter((w) => outlet === "all" || w.outlet === outlet).sort((a, b) => b.date.localeCompare(a.date));
  const perOutlet = OUTLETS.map((o) => ({ o, sum: state.waste.filter((w) => w.outlet === o.id).reduce((s, w) => s + w.cost, 0) }));
  const maxSum = Math.max(1, ...perOutlet.map((x) => x.sum));

  const add = () => {
    if (!f.ingredientId || f.qty <= 0) return;
    update((s) => ({ ...s, waste: [...s.waste, { id: uid(), ...f, cost: Math.round(cost * 100) / 100 }] }));
    toast(`Otpad upisan: ${eur(cost)}`);
    setF({ ...f, qty: 0 });
  };

  return (
    <Card className="mt-6">
      <SectionTitle icon={<Trash2 size={18} />} title="Otpad" right={<span className="text-sm font-semibold tabular-nums text-ink">{eur(list.reduce((s, w) => s + w.cost, 0))}</span>} />
      <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prodajno mjesto"><select className="input" value={f.outlet} onChange={(e) => setF({ ...f, outlet: e.target.value as Outlet })}>{OUTLETS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select></Field>
            <Field label="Datum"><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          </div>
          <Field label="Namirnica"><select className="input" value={f.ingredientId} onChange={(e) => setF({ ...f, ingredientId: e.target.value })}>{state.ingredients.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`Količina (${ing?.unit ?? ""})`}><NumInput value={f.qty} step="0.01" min={0} onChange={(n) => setF({ ...f, qty: n })} /></Field>
            <Field label="Razlog"><select className="input" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value as WasteReason })}>{WASTE_REASONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select></Field>
          </div>
          <button className="btn-primary w-full" disabled={!f.ingredientId || f.qty <= 0} onClick={add}><Plus size={16} /> Upiši otpad · {eur(cost)}</button>
          <div className="space-y-3 pt-3">
            {perOutlet.map(({ o, sum }) => (
              <div key={o.id}>
                <div className="flex justify-between text-sm"><span className="text-slate-600">{o.label}</span><span className="font-semibold tabular-nums">{eur(sum)}</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-500" style={{ width: `${(sum / maxSum) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-100">
          {!list.length ? (
            <Empty icon={<Trash2 size={20} />} title="Nema unosa" text="Upišite otpad čim nastane. Trošak se računa po trenutnoj nabavnoj cijeni." />
          ) : (
            <div className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
              {list.map((w) => (
                <div key={w.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">{byId.get(w.ingredientId)?.name ?? "Obrisana namirnica"} · {qty(w.qty)} {byId.get(w.ingredientId)?.unit}</div>
                    <div className="text-xs text-slate-400">{hrDate(w.date)} · {OUTLET_LABEL[w.outlet]} · {WASTE_LABEL[w.reason]}</div>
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
  return (
    <>
      <PageHeader title="Doručak i otpad" subtitle="Koliko stoji doručak po gostu i koliko novca završi u smeću, po prodajnom mjestu." />
      <BreakfastCalc />
      <WasteLog />
    </>
  );
}
