import { ChefHat, Copy, FlaskConical, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "../store";
import type { Dish, Outlet, VatRate } from "../lib/types";
import { OUTLETS, OUTLET_LABEL } from "../lib/constants";
import { dishMetrics, grossQty, inheritedAllergens, lineCost, priceMap, simulate } from "../lib/calc";
import { eur, pct, qty, signedPct, uid } from "../lib/format";
import { AllergenBadges, Card, Empty, FcBadge, Field, Modal, NumInput, PageHeader, SectionTitle } from "../components/ui";

const blankDish = (outlet: Outlet): Dish => ({ id: "", name: "", outlet, category: "", price: 0, basePrice: 0, vat: 13, lines: [] });

function DishModal({ value, onClose }: { value: Dish; onClose: () => void }) {
  const { state, update, toast } = useStore();
  const [f, setF] = useState<Dish>(structuredClone(value));
  const isNew = !value.id;
  const prices = useMemo(() => priceMap(state.ingredients), [state.ingredients]);
  const m = dishMetrics(f, prices);
  const allergens = inheritedAllergens(f, state.ingredients);
  const byId = new Map(state.ingredients.map((i) => [i.id, i]));
  const setLine = (idx: number, patch: Partial<Dish["lines"][number]>) => setF((d) => ({ ...d, lines: d.lines.map((l, i) => (i === idx ? { ...l, ...patch } : l)) }));

  const save = () => {
    if (!f.name.trim()) return;
    const item: Dish = { ...f, name: f.name.trim(), id: f.id || uid(), basePrice: f.basePrice || f.price, lines: f.lines.filter((l) => l.ingredientId && l.qty > 0) };
    update((s) => ({ ...s, dishes: isNew ? [...s.dishes, item] : s.dishes.map((d) => (d.id === item.id ? item : d)) }));
    toast(isNew ? "Normativ dodan." : "Normativ spremljen.");
    onClose();
  };

  return (
    <Modal open wide onClose={onClose} title={isNew ? "Novi normativ" : f.name || "Normativ"} footer={<><button className="btn-ghost" onClick={onClose}>Odustani</button><button className="btn-primary" disabled={!f.name.trim()} onClick={save}>Spremi normativ</button></>}>
      <div className="grid gap-4 sm:grid-cols-6">
        <Field label="Naziv" className="sm:col-span-3"><input className="input" autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Prodajno mjesto" className="sm:col-span-3">
          <select className="input" value={f.outlet} onChange={(e) => setF({ ...f, outlet: e.target.value as Outlet })}>{OUTLETS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
        </Field>
        <Field label="Kategorija" className="sm:col-span-3"><input className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} placeholder="npr. Glavna jela" /></Field>
        <Field label="Cijena s PDV-om (€)" className="sm:col-span-3"><NumInput value={f.price} onChange={(n) => setF({ ...f, price: n })} min={0} /></Field>
        <Field label="Bazna cijena 10. 9. 2026. (€)" className="sm:col-span-3"><NumInput value={f.basePrice} onChange={(n) => setF({ ...f, basePrice: n })} min={0} placeholder="= cijena" /></Field>
        <Field label="PDV" className="sm:col-span-3">
          <select className="input" value={f.vat} onChange={(e) => setF({ ...f, vat: Number(e.target.value) as VatRate })}><option value={13}>13 %</option><option value={25}>25 %</option></select>
        </Field>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <div className="label mb-0">Sastojci po porciji</div>
          <button className="btn-ghost py-1.5" disabled={!state.ingredients.length} onClick={() => setF((d) => ({ ...d, lines: [...d.lines, { ingredientId: state.ingredients[0]?.id ?? "", qty: 0, yieldPct: 100 }] }))}>
            <Plus size={14} /> Dodaj sastojak
          </button>
        </div>
        {!state.ingredients.length && <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Prvo dodajte namirnice.</div>}
        <div className="space-y-2">
          {f.lines.map((l, idx) => {
            const ing = byId.get(l.ingredientId);
            return (
              <div key={idx} className="grid grid-cols-12 items-end gap-2 rounded-xl border border-slate-200 p-3">
                <Field label="Namirnica" className="col-span-12 sm:col-span-4">
                  <select className="input" value={l.ingredientId} onChange={(e) => setLine(idx, { ingredientId: e.target.value })}>
                    {state.ingredients.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </Field>
                <Field label={`Neto (${ing?.unit ?? ""})`} className="col-span-4 sm:col-span-2"><NumInput value={l.qty} step="0.001" min={0} onChange={(n) => setLine(idx, { qty: n })} /></Field>
                <Field label="Prinos %" className="col-span-4 sm:col-span-2"><NumInput value={l.yieldPct} step="1" min={1} onChange={(n) => setLine(idx, { yieldPct: Math.min(100, Math.max(1, n)) })} /></Field>
                <div className="col-span-4 pb-2.5 text-xs text-slate-500 sm:col-span-2">
                  Bruto <span className="font-semibold tabular-nums text-ink">{qty(grossQty(l.qty, l.yieldPct))}</span> {ing?.unit}
                </div>
                <div className="col-span-10 pb-2.5 text-right text-sm font-semibold tabular-nums text-ink sm:col-span-1">{eur(lineCost(l, prices))}</div>
                <button className="col-span-2 mb-1 justify-self-end rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:col-span-1" onClick={() => setF((d) => ({ ...d, lines: d.lines.filter((_, i) => i !== idx) }))} aria-label="Ukloni sastojak">
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-teal-deep p-4 text-white sm:grid-cols-5">
        <div><div className="text-[11px] uppercase tracking-wide text-white/60">Neto cijena</div><div className="text-lg font-semibold tabular-nums">{eur(m.net)}</div></div>
        <div><div className="text-[11px] uppercase tracking-wide text-white/60">Trošak porcije</div><div className="text-lg font-semibold tabular-nums">{eur(m.cost)}</div></div>
        <div><div className="text-[11px] uppercase tracking-wide text-white/60">Food cost</div><div className="text-lg font-semibold tabular-nums">{pct(m.foodCostPct)}</div></div>
        <div><div className="text-[11px] uppercase tracking-wide text-white/60">Bruto marža</div><div className="text-lg font-semibold tabular-nums">{eur(m.margin)}</div></div>
        <div className="col-span-2 sm:col-span-1"><div className="mb-1 text-[11px] uppercase tracking-wide text-white/60">Alergeni</div><div className="[&_span]:bg-white/15 [&_span]:text-white">{allergens.length ? <AllergenBadges ids={allergens} compact /> : <span className="text-sm text-white/70">nema</span>}</div></div>
      </div>
    </Modal>
  );
}

function Simulator() {
  const { state } = useStore();
  const [ingId, setIngId] = useState<string>("all");
  const [change, setChange] = useState(10);
  const rows = useMemo(() => simulate(state.dishes.filter((d) => d.lines.length), state.ingredients, ingId, change), [state.dishes, state.ingredients, ingId, change]);
  const sum = rows.reduce((a, r) => ({ before: a.before + r.before.margin, after: a.after + r.after.margin }), { before: 0, after: 0 });
  const avg = (k: "before" | "after") => (rows.length ? rows.reduce((s, r) => s + r[k].foodCostPct, 0) / rows.length : 0);

  return (
    <Card className="mt-6">
      <SectionTitle icon={<FlaskConical size={18} />} title="Što ako?" right={<span className="text-xs text-slate-400">simulacija, ništa se ne sprema</span>} />
      <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-5">
          <Field label="Namirnica">
            <select className="input" value={ingId} onChange={(e) => setIngId(e.target.value)}>
              <option value="all">Sve namirnice</option>
              {[...state.ingredients].sort((a, b) => a.name.localeCompare(b.name, "hr")).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </Field>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label mb-0">Promjena nabavne cijene</span>
              <span className={`text-lg font-semibold tabular-nums ${change > 0 ? "text-rose-600" : change < 0 ? "text-emerald-600" : "text-ink"}`}>{change > 0 ? "+" : ""}{change} %</span>
            </div>
            <input type="range" min={-20} max={50} step={1} value={change} onChange={(e) => setChange(Number(e.target.value))} className="w-full accent-[#0B3B3C]" aria-label="Promjena cijene u postocima" />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400"><span>−20 %</span><span>0</span><span>+50 %</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-3"><div className="text-[11px] uppercase tracking-wide text-slate-500">Prosj. food cost</div><div className="mt-1 text-sm tabular-nums text-slate-500">{pct(avg("before"))} →</div><div className="text-lg font-semibold tabular-nums text-ink">{pct(avg("after"))}</div></div>
            <div className="rounded-xl bg-slate-50 p-3"><div className="text-[11px] uppercase tracking-wide text-slate-500">Marža, 1 porcija svega</div><div className="mt-1 text-sm tabular-nums text-slate-500">{eur(sum.before)} →</div><div className={`text-lg font-semibold tabular-nums ${sum.after < sum.before ? "text-rose-600" : "text-emerald-600"}`}>{eur(sum.after)}</div></div>
          </div>
        </div>
        <div className="-mx-5 overflow-x-auto md:mx-0">
          <table className="w-full min-w-[460px]">
            <thead className="bg-slate-50/60"><tr><th className="th">Jelo</th><th className="th text-right">Food cost</th><th className="th text-right">Marža</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.dish.id}>
                  <td className="td"><div className="font-medium text-ink">{r.dish.name}</div><div className="text-xs text-slate-400">{OUTLET_LABEL[r.dish.outlet]}</div></td>
                  <td className="td text-right whitespace-nowrap"><span className="mr-2 text-xs tabular-nums text-slate-400">{pct(r.before.foodCostPct)}</span><FcBadge value={r.after.foodCostPct} /></td>
                  <td className="td text-right whitespace-nowrap tabular-nums"><span className="mr-2 text-xs text-slate-400">{eur(r.before.margin)}</span><span className="font-semibold">{eur(r.after.margin)}</span><div className={`text-[11px] ${r.after.margin < r.before.margin ? "text-rose-600" : "text-emerald-600"}`}>{signedPct(r.before.margin ? ((r.after.margin - r.before.margin) / r.before.margin) * 100 : 0)}</div></td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={3} className="td py-8 text-center text-slate-500">Ova namirnica nije ni u jednom normativu.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}

export default function Normativi() {
  const { state, prices, outlet, update, toast } = useStore();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Dish | null>(null);
  const list = state.dishes
    .filter((d) => (outlet === "all" || d.outlet === outlet) && (!q || d.name.toLowerCase().includes(q.toLowerCase())))
    .map((d) => ({ d, m: dishMetrics(d, prices), a: inheritedAllergens(d, state.ingredients) }))
    .sort((a, b) => b.m.foodCostPct - a.m.foodCostPct);

  const remove = (d: Dish) => {
    if (!confirm(`Obrisati "${d.name}"?`)) return;
    update((s) => ({ ...s, dishes: s.dishes.filter((x) => x.id !== d.id) }));
    toast("Normativ obrisan.");
  };
  const duplicate = (d: Dish) => {
    update((s) => ({ ...s, dishes: [...s.dishes, { ...structuredClone(d), id: uid(), name: d.name + " (kopija)" }] }));
    toast("Kopija napravljena.");
  };

  return (
    <>
      <PageHeader
        title="Normativi i food cost"
        subtitle="Neto količina po porciji i prinos nakon čišćenja daju stvarni trošak. Alergeni se nasljeđuju iz namirnica."
        actions={<button className="btn-primary" onClick={() => setEdit(blankDish(outlet === "all" ? "restoran" : outlet))}><Plus size={16} /> Novi normativ</button>}
      />
      <Card>
        <div className="border-b border-slate-100 p-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Traži jelo ili piće" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {!list.length ? (
          <Empty icon={<ChefHat size={20} />} title="Nema normativa" text="Dodajte prvo jelo ili piće sa sastojcima." action={<button className="btn-primary" onClick={() => setEdit(blankDish("restoran"))}><Plus size={16} /> Novi normativ</button>} />
        ) : (
          <div className="divide-y divide-slate-100">
            {list.map(({ d, m, a }) => (
              <div key={d.id} className="grid grid-cols-2 items-center gap-3 px-5 py-4 hover:bg-slate-50/60 md:grid-cols-[minmax(0,2.2fr)_repeat(4,minmax(0,1fr))_auto]">
                <button className="col-span-2 min-w-0 text-left md:col-span-1" onClick={() => setEdit(d)}>
                  <div className="truncate font-medium text-ink">{d.name}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{OUTLET_LABEL[d.outlet]}</span>·<span>{d.category || "–"}</span>·<span>{d.lines.length} sastojaka</span>
                  </div>
                  <div className="mt-1.5"><AllergenBadges ids={a} compact /></div>
                </button>
                <div><div className="text-[11px] uppercase tracking-wide text-slate-400">Cijena</div><div className="font-semibold tabular-nums">{eur(d.price)}</div><div className="text-[11px] text-slate-400">neto {eur(m.net)}</div></div>
                <div><div className="text-[11px] uppercase tracking-wide text-slate-400">Trošak</div><div className="font-semibold tabular-nums">{eur(m.cost)}</div></div>
                <div><div className="text-[11px] uppercase tracking-wide text-slate-400">Food cost</div><FcBadge value={m.foodCostPct} /></div>
                <div><div className="text-[11px] uppercase tracking-wide text-slate-400">Marža</div><div className="font-semibold tabular-nums">{eur(m.margin)}</div></div>
                <div className="col-span-2 flex justify-end gap-1 md:col-span-1">
                  <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => setEdit(d)} aria-label="Uredi"><Pencil size={16} /></button>
                  <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => duplicate(d)} aria-label="Kopiraj"><Copy size={16} /></button>
                  <button className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" onClick={() => remove(d)} aria-label="Obriši"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
      <Simulator />
      {edit && <DishModal value={edit} onClose={() => setEdit(null)} />}
    </>
  );
}
