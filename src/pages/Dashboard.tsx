import { AlertTriangle, ChefHat, Coffee, Percent, Trash2, TrendingUp, Wallet } from "lucide-react";
import { useMemo } from "react";
import { useStore } from "../store";
import { breakfastTotals, dishMetrics, fcStatus, priceChangePct } from "../lib/calc";
import { OUTLETS, OUTLET_LABEL } from "../lib/constants";
import { eur, pct, signedPct } from "../lib/format";
import { Card, Empty, FcBadge, Kpi, PageHeader, SectionTitle, fcBarColor } from "../components/ui";
import { navigate } from "../router";

function Bar({ label, sub, value, max }: { label: string; sub?: string; value: number; max: number }) {
  const w = Math.max(2, Math.min(100, (value / max) * 100));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5">
      <div className="truncate text-sm text-ink">
        {label} {sub && <span className="text-xs text-slate-400">· {sub}</span>}
      </div>
      <div className="text-right text-sm font-semibold tabular-nums text-ink">{pct(value)}</div>
      <div className="col-span-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${fcBarColor(value)} transition-all duration-500`} style={{ width: `${w}%` }} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { state, prices, outlet } = useStore();
  const target = state.settings.targetFoodCost;

  const rows = useMemo(
    () =>
      state.dishes
        .filter((d) => outlet === "all" || d.outlet === outlet)
        .map((d) => ({ d, m: dishMetrics(d, prices) }))
        .filter((r) => r.d.lines.length > 0),
    [state.dishes, prices, outlet],
  );
  const avgFc = rows.length ? rows.reduce((s, r) => s + r.m.foodCostPct, 0) / rows.length : 0;
  const avgMargin = rows.length ? rows.reduce((s, r) => s + r.m.margin, 0) / rows.length : 0;
  const bf = breakfastTotals(state.breakfast, prices);
  const waste = state.waste.filter((w) => outlet === "all" || w.outlet === outlet).reduce((s, w) => s + w.cost, 0);

  const overTarget = rows.filter((r) => r.m.foodCostPct > target).sort((a, b) => b.m.foodCostPct - a.m.foodCostPct);
  const rising = state.ingredients
    .map((i) => ({ i, ch: priceChangePct(i.prevPrice, i.price) }))
    .filter((x) => x.ch > 0.05)
    .sort((a, b) => b.ch - a.ch);

  const byOutlet = OUTLETS.map((o) => {
    const rs = state.dishes.filter((d) => d.outlet === o.id && d.lines.length).map((d) => dishMetrics(d, prices).foodCostPct);
    return { o, avg: rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : 0, n: rs.length };
  }).filter((x) => x.n > 0);

  const topDishes = [...rows].sort((a, b) => b.m.foodCostPct - a.m.foodCostPct).slice(0, 10);
  const maxBar = Math.max(45, ...topDishes.map((r) => r.m.foodCostPct), ...byOutlet.map((x) => x.avg));

  return (
    <>
      <PageHeader title="Pregled" subtitle={`Food cost, marža, doručak i otpad${outlet === "all" ? " za sve objekte" : " · " + OUTLET_LABEL[outlet]}. Ciljani food cost: ${pct(target, 0)}.`} />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-5">
        <Kpi label="Prosječni food cost" value={pct(avgFc)} icon={<Percent size={18} />} tone={rows.length ? fcStatus(avgFc) : "default"} hint={`${rows.length} jela i pića`} />
        <Kpi label="Prosječna marža" value={eur(avgMargin)} icon={<Wallet size={18} />} hint="po porciji, bez PDV-a" />
        <Kpi label="Doručak po gostu" value={eur(bf.perGuest)} icon={<Coffee size={18} />} tone={state.breakfast.items.length ? (bf.overBudget ? "bad" : "ok") : "default"} hint={`cilj ${eur(state.breakfast.budgetPerGuest)}`} />
        <Kpi label="Otpad" value={eur(waste)} icon={<Trash2 size={18} />} tone={waste > 0 ? "warn" : "default"} hint={`${state.waste.filter((w) => outlet === "all" || w.outlet === outlet).length} unosa`} />
        <Kpi label="Aktivni normativi" value={rows.length} icon={<ChefHat size={18} />} hint={`od ${state.dishes.length} stavki jelovnika`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <SectionTitle icon={<Percent size={18} />} title="Food cost po jelu" right={<span className="text-xs text-slate-400">najviši prvi</span>} />
          <div className="space-y-4 p-5">
            {topDishes.length ? (
              topDishes.map((r) => <Bar key={r.d.id} label={r.d.name} sub={OUTLET_LABEL[r.d.outlet]} value={r.m.foodCostPct} max={maxBar} />)
            ) : (
              <Empty icon={<ChefHat size={20} />} title="Nema normativa" text="Dodajte jelo s barem jednim sastojkom." action={<button className="btn-primary" onClick={() => navigate("/normativi")}>Dodaj normativ</button>} />
            )}
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <SectionTitle icon={<AlertTriangle size={18} />} title="Upozorenja" right={<span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">{overTarget.length + rising.length}</span>} />
            <div className="divide-y divide-slate-100">
              {overTarget.slice(0, 5).map((r) => (
                <button key={r.d.id} onClick={() => navigate("/normativi")} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">{r.d.name}</div>
                    <div className="text-xs text-slate-500">iznad cilja {pct(target, 0)} · {OUTLET_LABEL[r.d.outlet]}</div>
                  </div>
                  <FcBadge value={r.m.foodCostPct} />
                </button>
              ))}
              {rising.slice(0, 5).map(({ i, ch }) => (
                <button key={i.id} onClick={() => navigate("/namirnice")} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">{i.name}</div>
                    <div className="text-xs text-slate-500">
                      {eur(i.prevPrice)} → {eur(i.price)} / {i.unit}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                    <TrendingUp size={14} /> {signedPct(ch)}
                  </span>
                </button>
              ))}
              {overTarget.length + rising.length === 0 && <div className="px-5 py-8 text-center text-sm text-slate-500">Sve je unutar cilja.</div>}
            </div>
          </Card>

          <Card>
            <SectionTitle icon={<TrendingUp size={18} />} title="Food cost po prodajnom mjestu" />
            <div className="space-y-4 p-5">
              {byOutlet.length ? byOutlet.map((x) => <Bar key={x.o.id} label={x.o.label} sub={`${x.n} stavki`} value={x.avg} max={maxBar} />) : <div className="text-sm text-slate-500">Nema podataka.</div>}
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 px-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> do 28 %</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> 28–35 %</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" /> iznad 35 %</span>
      </div>
    </>
  );
}
