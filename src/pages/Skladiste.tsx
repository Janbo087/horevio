import { AlertTriangle, Boxes, ClipboardCheck, ClipboardList, PackageCheck, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "../store";
import type { CountLine, Outlet } from "../lib/types";
import { isLowStock, stockIn, stockValue, stockVariance } from "../lib/stock";
import { eur, hrDate, localTodayIso, qty, uid } from "../lib/format";
import { Card, Empty, Kpi, Modal, NumInput, OutletSelect, PageHeader, SectionTitle, StatusPill, Tabs } from "../components/ui";

function Stanje() {
  const { state, update, outlet, outlets } = useStore();
  const [where, setWhere] = useState<Outlet>((outlet === "all" ? outlets[0]?.id : outlet) ?? "restoran");
  const [q, setQ] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);
  const list = state.ingredients
    .filter((i) => (!q || i.name.toLowerCase().includes(q.toLowerCase())) && (!onlyLow || isLowStock(i)))
    .sort((a, b) => Number(isLowStock(b)) - Number(isLowStock(a)) || a.name.localeCompare(b.name, "hr"));
  const setStock = (id: string, v: number) => update((s) => ({ ...s, ingredients: s.ingredients.map((i) => (i.id === id ? { ...i, stock: { ...i.stock, [where]: Math.max(0, v) } } : i)) }));
  const setMin = (id: string, v: number) => update((s) => ({ ...s, ingredients: s.ingredients.map((i) => (i.id === id ? { ...i, minStock: Math.max(0, v) } : i)) }));
  const low = state.ingredients.filter(isLowStock);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Vrijednost zalihe" value={eur(stockValue(state.ingredients, "all"))} icon={<Boxes size={18} />} hint="sva prodajna mjesta" />
        <Kpi label={`Zaliha · ${outlets.find((o) => o.id === where)?.label ?? ""}`} value={eur(stockValue(state.ingredients, where))} icon={<PackageCheck size={18} />} />
        <Kpi label="Ispod minimuma" value={low.length} icon={<AlertTriangle size={18} />} tone={low.length ? "warn" : "ok"} hint="ukupna zaliha < minimum" />
        <Kpi label="Zadnja inventura" value={state.counts[0] ? hrDate(state.counts[0].date) : "–"} icon={<ClipboardCheck size={18} />} hint={state.counts[0] ? `razlika ${eur(state.counts[0].varianceValue)}` : "još nije rađena"} />
      </div>
      <Card className="mt-6">
        <div className="flex flex-col gap-2 border-b border-slate-100 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Traži namirnicu" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <OutletSelect value={where} onChange={(v) => setWhere(v as Outlet)} className="md:w-56" />
          <label className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600">
            <input type="checkbox" className="accent-[#0B3B3C]" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} /> Samo niska zaliha
          </label>
        </div>
        {!list.length ? <Empty icon={<Boxes size={20} />} title="Nema artikala" text="Zalihe se vode za svaku namirnicu iz kataloga." /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="bg-slate-50/60"><tr><th className="th">Namirnica</th><th className="th w-36">Stanje ovdje</th><th className="th text-right">Ukupno</th><th className="th w-32">Minimum</th><th className="th text-right">Vrijednost</th><th className="th">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((i) => (
                  <tr key={i.id} className={isLowStock(i) ? "bg-amber-50/40" : ""}>
                    <td className="td"><div className="font-medium text-ink">{i.name}</div><div className="text-xs text-slate-400">{i.category} · {eur(i.price)}/{i.unit}</div></td>
                    <td className="td"><div className="flex items-center gap-1"><NumInput value={i.stock[where] ?? 0} min={0} step="0.1" onChange={(n) => setStock(i.id, n)} className="py-1.5" aria-label={`Stanje ${i.name}`} /><span className="w-7 text-xs text-slate-400">{i.unit}</span></div></td>
                    <td className="td text-right tabular-nums">{qty(stockIn(i, "all"))} {i.unit}</td>
                    <td className="td"><NumInput value={i.minStock} min={0} step="0.1" onChange={(n) => setMin(i.id, n)} className="py-1.5" aria-label={`Minimum ${i.name}`} /></td>
                    <td className="td text-right font-semibold tabular-nums">{eur(stockIn(i, "all") * i.price)}</td>
                    <td className="td"><StatusPill ok={!isLowStock(i)} okText="OK" badText="Naruči" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

function Inventura() {
  const { state, update, prices, outlet, outlets, toast } = useStore();
  const [where, setWhere] = useState<Outlet>((outlet === "all" ? outlets[0]?.id : outlet) ?? "restoran");
  const [lines, setLines] = useState<CountLine[] | null>(null);
  const [view, setView] = useState<string | null>(null);
  const v = useMemo(() => (lines ? stockVariance(lines, prices) : null), [lines, prices]);
  const byId = new Map(state.ingredients.map((i) => [i.id, i]));

  const start = () => {
    const ls = state.ingredients
      .filter((i) => (i.stock[where] ?? 0) > 0 || i.minStock > 0)
      .sort((a, b) => a.category.localeCompare(b.category, "hr") || a.name.localeCompare(b.name, "hr"))
      .map((i) => ({ ingredientId: i.id, expected: i.stock[where] ?? 0, counted: i.stock[where] ?? 0 }));
    setLines(ls);
  };
  const finish = () => {
    if (!lines || !v) return;
    update((s) => ({
      ...s,
      ingredients: s.ingredients.map((i) => {
        const l = lines.find((x) => x.ingredientId === i.id);
        return l ? { ...i, stock: { ...i.stock, [where]: l.counted } } : i;
      }),
      counts: [{ id: uid(), date: localTodayIso(), outlet: where, lines, varianceValue: Math.round(v.total * 100) / 100 }, ...s.counts],
    }));
    toast(`Inventura zaključena. Razlika ${eur(v.total)}.`);
    setLines(null);
  };
  const viewed = state.counts.find((c) => c.id === view);
  const label = (o: Outlet) => outlets.find((x) => x.id === o)?.label ?? o;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Card>
        <SectionTitle icon={<ClipboardList size={18} />} title="Brza inventura" right={v ? <span className={`text-sm font-semibold tabular-nums ${v.total < 0 ? "text-rose-600" : "text-emerald-600"}`}>{eur(v.total)}</span> : undefined} />
        {!lines ? (
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
            <label className="flex-1"><span className="label">Prodajno mjesto</span><OutletSelect value={where} onChange={(x) => setWhere(x as Outlet)} /></label>
            <button className="btn-primary" onClick={start}><ClipboardCheck size={16} /> Započni brojanje</button>
          </div>
        ) : (
          <>
            <div className="max-h-[520px] overflow-auto">
              <table className="w-full min-w-[560px]">
                <thead className="sticky top-0 bg-slate-50"><tr><th className="th">Namirnica</th><th className="th text-right">Očekivano</th><th className="th w-36">Izbrojano</th><th className="th text-right">Razlika</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {v!.lines.map((l, idx) => {
                    const i = byId.get(l.ingredientId);
                    return (
                      <tr key={l.ingredientId}>
                        <td className="td font-medium text-ink">{i?.name}</td>
                        <td className="td text-right tabular-nums text-slate-500">{qty(l.expected)} {i?.unit}</td>
                        <td className="td"><NumInput value={l.counted} min={0} step="0.1" className="py-1.5" onChange={(n) => setLines((ls) => ls!.map((x, j) => (j === idx ? { ...x, counted: Math.max(0, n) } : x)))} aria-label={`Izbrojano ${i?.name}`} /></td>
                        <td className={`td text-right text-sm font-semibold tabular-nums ${l.value < 0 ? "text-rose-600" : l.value > 0 ? "text-emerald-600" : "text-slate-400"}`}>{l.diff === 0 ? "–" : `${l.diff > 0 ? "+" : ""}${qty(l.diff)} · ${eur(l.value)}`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-slate-600">Manjak <b className="text-rose-600">{eur(v!.shortage)}</b> · višak <b className="text-emerald-600">{eur(v!.surplus)}</b></div>
              <div className="flex gap-2"><button className="btn-ghost" onClick={() => setLines(null)}>Odustani</button><button className="btn-primary" onClick={finish}>Zaključi inventuru</button></div>
            </div>
          </>
        )}
      </Card>
      <Card>
        <SectionTitle icon={<ClipboardCheck size={18} />} title="Povijest inventura" />
        <div className="divide-y divide-slate-100">
          {state.counts.map((c) => (
            <button key={c.id} onClick={() => setView(c.id)} className="flex w-full items-center justify-between px-5 py-3 text-left hover:bg-slate-50">
              <div><div className="text-sm font-medium text-ink">{hrDate(c.date)} · {label(c.outlet)}</div><div className="text-xs text-slate-400">{c.lines.length} stavki</div></div>
              <span className={`text-sm font-semibold tabular-nums ${c.varianceValue < 0 ? "text-rose-600" : "text-emerald-600"}`}>{eur(c.varianceValue)}</span>
            </button>
          ))}
          {!state.counts.length && <div className="px-5 py-8 text-center text-sm text-slate-500">Još nema zaključenih inventura.</div>}
        </div>
      </Card>
      {viewed && (
        <Modal open onClose={() => setView(null)} title={`Inventura ${hrDate(viewed.date)} · ${label(viewed.outlet)}`}>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-slate-500"><th className="py-2">Namirnica</th><th className="text-right">Očekivano</th><th className="text-right">Izbrojano</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {viewed.lines.map((l) => <tr key={l.ingredientId}><td className="py-2">{byId.get(l.ingredientId)?.name ?? "Obrisana namirnica"}</td><td className="text-right tabular-nums">{qty(l.expected)}</td><td className="text-right tabular-nums">{qty(l.counted)}</td></tr>)}
            </tbody>
          </table>
          <div className="mt-4 text-right font-semibold">Razlika: {eur(viewed.varianceValue)}</div>
        </Modal>
      )}
    </div>
  );
}

export default function Skladiste() {
  const [tab, setTab] = useState<"stanje" | "inventura">("stanje");
  return (
    <>
      <PageHeader title="Skladište i inventura" subtitle="Zaliha po prodajnom mjestu, minimalne količine i inventura s razlikom u eurima." />
      <Tabs value={tab} onChange={setTab} items={[{ id: "stanje", label: "Stanje zaliha", icon: <Boxes size={16} /> }, { id: "inventura", label: "Inventura", icon: <ClipboardCheck size={16} /> }]} />
      {tab === "stanje" ? <Stanje /> : <Inventura />}
    </>
  );
}
