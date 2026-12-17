import type { Outlet } from "../lib/types";
import { AlertTriangle, Boxes, ChefHat, Coffee, FileUp, Percent, Rocket, Settings, Sparkles, ThermometerSnowflake, Trash2, TrendingUp, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "../store";
import { breakfastTotals, dishMetrics, fcStatus, priceChangePct } from "../lib/calc";
import { menuEngineering, ME_LABEL, type MeClass } from "../lib/engineering";
import { isLowStock, stockIn, stockValue } from "../lib/stock";
import { logStatus, missingToday } from "../lib/haccp";
import { daysAgoIso, eur, localTodayIso, pct, signedPct } from "../lib/format";
import { Card, Empty, FcBadge, Kpi, PageHeader, SectionTitle, fcBarColor } from "../components/ui";
import { navigate } from "../router";

function Bar({ label, sub, value, max }: { label: string; sub?: string; value: number; max: number }) {
  const w = Math.max(2, Math.min(100, (value / max) * 100));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5">
      <div className="truncate text-sm text-ink">{label} {sub && <span className="text-xs text-slate-400">· {sub}</span>}</div>
      <div className="text-right text-sm font-semibold tabular-nums text-ink">{pct(value)}</div>
      <div className="col-span-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${fcBarColor(value)} transition-all duration-700`} style={{ width: `${w}%` }} />
      </div>
    </div>
  );
}

const ME_COLORS: Record<MeClass, { dot: string; bg: string; text: string }> = {
  zvijezda: { dot: "#10b981", bg: "bg-emerald-50", text: "text-emerald-800" },
  konj: { dot: "#f59e0b", bg: "bg-amber-50", text: "text-amber-800" },
  zagonetka: { dot: "#6366f1", bg: "bg-indigo-50", text: "text-indigo-800" },
  pas: { dot: "#f43f5e", bg: "bg-rose-50", text: "text-rose-800" },
};

function MenuEngineering({ rows: allRows }: { rows: { id: string; name: string; margin: number; sales: number; outlet: Outlet }[] }) {
  const { outletLabel } = useStore();
  const [hover, setHover] = useState<string | null>(null);
  // Kasavana–Smith se računa unutar jedne ponude: hrana i piće se ne miješaju.
  const groupsAvail = useMemo(() => {
    const count = new Map<Outlet, number>();
    allRows.forEach((r) => count.set(r.outlet, (count.get(r.outlet) ?? 0) + 1));
    return [...count.entries()].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([o]) => o);
  }, [allRows]);
  const [grp, setGrp] = useState<Outlet | null>(null);
  const active = grp && groupsAvail.includes(grp) ? grp : groupsAvail[0] ?? null;
  const rows = useMemo(() => (active ? allRows.filter((r) => r.outlet === active) : allRows), [allRows, active]);
  const me = useMemo(() => menuEngineering(rows), [rows]);
  if (rows.length < 3) return <Empty icon={<Sparkles size={20} />} title="Premalo podataka" text="Za matricu trebaju barem 3 jela s upisanom prodajom (broj porcija u 30 dana)." />;
  const names = new Map(rows.map((r) => [r.id, r.name]));
  const W = 560, H = 300, P = 36;
  const maxShare = Math.max(...me.rows.map((r) => r.share), me.popThreshold) * 1.1;
  const margins = me.rows.map((r) => r.margin);
  const minM = Math.min(0, ...margins), maxM = Math.max(...margins) * 1.1;
  const x = (s: number) => P + (s / maxShare) * (W - P * 2);
  const y = (m: number) => H - P - ((m - minM) / (maxM - minM || 1)) * (H - P * 2);
  const tx = x(me.popThreshold), ty = y(me.avgMargin);
  const groups = (["zvijezda", "konj", "zagonetka", "pas"] as MeClass[]).map((c) => ({ c, items: me.rows.filter((r) => r.cls === c).sort((a, b) => b.sales - a.sales) }));

  return (
    <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div>
        {groupsAvail.length > 1 && (
          <div className="mb-3 inline-flex rounded-xl bg-slate-100 p-1">
            {groupsAvail.map((o) => (
              <button key={o} onClick={() => setGrp(o)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${active === o ? "bg-white text-teal-deep shadow-sm" : "text-slate-500 hover:text-ink"}`}>{outletLabel(o)}</button>
            ))}
          </div>
        )}
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Menu engineering matrica">
          <rect x={tx} y={P} width={W - P - tx} height={ty - P} fill="#ecfdf5" />
          <rect x={P} y={P} width={tx - P} height={ty - P} fill="#eef2ff" />
          <rect x={tx} y={ty} width={W - P - tx} height={H - P - ty} fill="#fffbeb" />
          <rect x={P} y={ty} width={tx - P} height={H - P - ty} fill="#fff1f2" />
          <line x1={tx} x2={tx} y1={P} y2={H - P} stroke="#94a3b8" strokeDasharray="4 4" />
          <line x1={P} x2={W - P} y1={ty} y2={ty} stroke="#94a3b8" strokeDasharray="4 4" />
          <text x={W - P - 6} y={P + 14} textAnchor="end" fontSize="11" fontWeight="700" fill="#047857">ZVIJEZDE</text>
          <text x={P + 6} y={P + 14} fontSize="11" fontWeight="700" fill="#4338ca">ZAGONETKE</text>
          <text x={W - P - 6} y={H - P - 8} textAnchor="end" fontSize="11" fontWeight="700" fill="#b45309">RADNI KONJI</text>
          <text x={P + 6} y={H - P - 8} fontSize="11" fontWeight="700" fill="#be123c">PSI</text>
          <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">Popularnost (udio prodaje) →</text>
          <text x={12} y={H / 2} textAnchor="middle" fontSize="10" fill="#64748b" transform={`rotate(-90 12 ${H / 2})`}>Marža po porciji →</text>
          {me.rows.map((r) => (
            <g key={r.id} onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)} style={{ cursor: "pointer" }}>
              <circle cx={x(r.share)} cy={y(r.margin)} r={hover === r.id ? 8 : 6} fill={ME_COLORS[r.cls].dot} stroke="#fff" strokeWidth={2} />
              {hover === r.id && (
                <g>
                  <rect x={Math.min(x(r.share) + 10, W - 190)} y={y(r.margin) - 30} width={180} height={26} rx={6} fill="#0F172A" />
                  <text x={Math.min(x(r.share) + 18, W - 182)} y={y(r.margin) - 13} fontSize="11" fill="#fff">{names.get(r.id)} · {r.margin.toFixed(2).replace(".", ",")} €</text>
                </g>
              )}
            </g>
          ))}
        </svg>
        <div className="mt-2 text-xs text-slate-500">Prosječna ponderirana marža {eur(me.avgMargin)} · prag popularnosti {pct(me.popThreshold * 100)} udjela.</div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {groups.map(({ c, items }) => (
          <div key={c} className={`rounded-2xl p-3.5 ${ME_COLORS[c].bg}`}>
            <div className={`flex items-center justify-between text-sm font-semibold ${ME_COLORS[c].text}`}>{ME_LABEL[c].name}<span className="tabular-nums">{items.length}</span></div>
            <div className="mt-1 text-[11px] leading-snug text-slate-600">{ME_LABEL[c].hint}</div>
            <ul className="mt-2 space-y-0.5 text-xs text-ink">
              {items.slice(0, 4).map((i) => <li key={i.id} className="truncate">• {names.get(i.id)}</li>)}
              {items.length > 4 && <li className="text-slate-400">+{items.length - 4} još</li>}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Onboarding() {
  const { switchWorkspace } = useStore();
  const steps = [
    { icon: <Settings size={18} />, title: "Podaci objekta", text: "Naziv, OIB, prodajna mjesta i ciljani food cost.", path: "/app/postavke" },
    { icon: <FileUp size={18} />, title: "Namirnice ili eRačun", text: "Učitajte XML eRačun dobavljača ili dodajte namirnice ručno.", path: "/app/namirnice" },
    { icon: <ChefHat size={18} />, title: "Prvi normativ", text: "Sastojci, neto količina i prinos. Food cost se računa sam.", path: "/app/normativi" },
  ];
  return (
    <Card className="mb-6 overflow-hidden">
      <div className="grid gap-0 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="p-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-soft px-3 py-1 text-xs font-semibold text-teal-deep"><Rocket size={14} /> Početak u 3 koraka</div>
          <div className="mt-4 space-y-3">
            {steps.map((s, i) => (
              <button key={s.title} onClick={() => navigate(s.path)} className="flex w-full items-start gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-teal-deep hover:bg-teal-soft/40">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-deep text-white">{s.icon}</span>
                <span><span className="block text-sm font-semibold text-ink">{i + 1}. {s.title}</span><span className="block text-xs text-slate-500">{s.text}</span></span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-center gap-3 bg-teal-deep p-6 text-white">
          <div className="text-lg font-semibold">Prvo pogledati kako radi?</div>
          <p className="text-sm text-white/70">Simulacija s fiktivnim restoranom ili hotelom. Vaši podaci ostaju netaknuti.</p>
          <button className="btn bg-white text-teal-deep hover:bg-teal-soft" onClick={() => switchWorkspace("demo-restoran")}>Pokreni simulaciju (Restoran)</button>
          <button className="btn border border-white/30 text-white hover:bg-white/10" onClick={() => switchWorkspace("demo-hotel")}>Pokreni simulaciju (Hotel)</button>
        </div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { state, prices, outlet, outletLabel, outlets } = useStore();
  const target = state.settings.targetFoodCost;
  const hasBreakfast = outlets.some((o) => o.id === "dorucak");

  const rows = useMemo(
    () => state.dishes.filter((d) => (outlet === "all" || d.outlet === outlet) && d.lines.length > 0).map((d) => ({ d, m: dishMetrics(d, prices) })),
    [state.dishes, prices, outlet],
  );
  const avgFc = rows.length ? rows.reduce((s, r) => s + r.m.foodCostPct, 0) / rows.length : 0;
  const avgMargin = rows.length ? rows.reduce((s, r) => s + r.m.margin, 0) / rows.length : 0;
  const bf = breakfastTotals(state.breakfast, prices);
  const since = daysAgoIso(30);
  const wasteList = state.waste.filter((w) => (outlet === "all" || w.outlet === outlet) && w.date >= since);
  const waste = wasteList.reduce((s, w) => s + w.cost, 0);

  const overTarget = rows.filter((r) => r.m.foodCostPct > target).sort((a, b) => b.m.foodCostPct - a.m.foodCostPct);
  const rising = state.ingredients.map((i) => ({ i, ch: priceChangePct(i.prevPrice, i.price) })).filter((x) => x.ch >= 5).sort((a, b) => b.ch - a.ch);
  const low = state.ingredients.filter(isLowStock);
  const today = localTodayIso();
  const haccpBad = state.tempLogs.filter((l) => l.date === today && logStatus(l, state.devices) !== "ok");
  const haccpMissing = missingToday(state.devices, state.tempLogs, today);

  const byOutlet = outlets
    .map((o) => {
      const rs = state.dishes.filter((d) => d.outlet === o.id && d.lines.length).map((d) => dishMetrics(d, prices).foodCostPct);
      return { o, avg: rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : 0, n: rs.length };
    })
    .filter((x) => x.n > 0);
  const topDishes = [...rows].sort((a, b) => b.m.foodCostPct - a.m.foodCostPct).slice(0, 10);
  const maxBar = Math.max(45, ...topDishes.map((r) => r.m.foodCostPct), ...byOutlet.map((x) => x.avg));
  const meRows = rows.filter((r) => r.d.sales > 0).map((r) => ({ id: r.d.id, name: r.d.name, margin: r.m.margin, sales: r.d.sales, outlet: r.d.outlet }));
  const alertCount = overTarget.length + rising.length + low.length + haccpBad.length + haccpMissing.length;
  const empty = state.kind === "own" && state.ingredients.length === 0 && state.dishes.length === 0;

  return (
    <>
      <PageHeader title="Pregled" subtitle={`${state.settings.businessName || "Moj objekt"}${outlet === "all" ? " · sva prodajna mjesta" : " · " + outletLabel(outlet)}. Ciljani food cost ${pct(target, 0)}.`} />
      {empty && <Onboarding />}

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-5">
        <Kpi label="Prosječni food cost" value={pct(avgFc)} icon={<Percent size={18} />} tone={rows.length ? fcStatus(avgFc) : "default"} hint={`${rows.length} jela i pića`} />
        <Kpi label="Prosječna marža" value={eur(avgMargin)} icon={<Wallet size={18} />} hint="po porciji, bez PDV-a" />
        {hasBreakfast ? (
          <Kpi label="Doručak po gostu" value={eur(bf.perGuest)} icon={<Coffee size={18} />} tone={state.breakfast.items.length ? (bf.overBudget ? "bad" : "ok") : "default"} hint={`budžet ${eur(state.breakfast.budgetPerGuest)}`} />
        ) : (
          <Kpi label="Vrijednost zalihe" value={eur(stockValue(state.ingredients, outlet))} icon={<Boxes size={18} />} hint={`${state.ingredients.filter((i) => stockIn(i, outlet) > 0).length} artikala na stanju`} />
        )}
        <Kpi label="Otpad, 30 dana" value={eur(waste)} icon={<Trash2 size={18} />} tone={waste > 0 ? "warn" : "default"} hint={`${wasteList.length} unosa`} />
        <Kpi label="Aktivni normativi" value={rows.length} icon={<ChefHat size={18} />} hint={`od ${state.dishes.length} stavki jelovnika`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <SectionTitle icon={<Percent size={18} />} title="Food cost po jelu" right={<span className="text-xs text-slate-400">najviši prvi</span>} />
          <div className="space-y-4 p-5">
            {topDishes.length ? topDishes.map((r) => <Bar key={r.d.id} label={r.d.name} sub={outletLabel(r.d.outlet)} value={r.m.foodCostPct} max={maxBar} />) : (
              <Empty icon={<ChefHat size={20} />} title="Nema normativa" text="Dodajte jelo s barem jednim sastojkom." action={<button className="btn-primary" onClick={() => navigate("/app/normativi")}>Dodaj normativ</button>} />
            )}
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <SectionTitle icon={<AlertTriangle size={18} />} title="Upozorenja" right={<span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${alertCount ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{alertCount}</span>} />
            <div className="max-h-[440px] divide-y divide-slate-100 overflow-y-auto">
              {overTarget.slice(0, 4).map((r) => (
                <button key={r.d.id} onClick={() => navigate("/app/normativi")} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50">
                  <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{r.d.name}</div><div className="text-xs text-slate-500">food cost iznad cilja · {outletLabel(r.d.outlet)}</div></div>
                  <FcBadge value={r.m.foodCostPct} />
                </button>
              ))}
              {rising.slice(0, 4).map(({ i, ch }) => (
                <button key={i.id} onClick={() => navigate("/app/namirnice")} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50">
                  <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{i.name}</div><div className="text-xs text-slate-500">poskupljenje · {eur(i.prevPrice)} → {eur(i.price)} / {i.unit}</div></div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600"><TrendingUp size={14} /> {signedPct(ch)}</span>
                </button>
              ))}
              {low.slice(0, 3).map((i) => (
                <button key={i.id} onClick={() => navigate("/app/skladiste")} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50">
                  <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{i.name}</div><div className="text-xs text-slate-500">niska zaliha · min. {i.minStock} {i.unit}</div></div>
                  <span className="text-xs font-semibold tabular-nums text-amber-700">{stockIn(i, "all").toLocaleString("hr-HR")} {i.unit}</span>
                </button>
              ))}
              {haccpBad.map((l) => (
                <button key={l.id} onClick={() => navigate("/app/haccp")} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50">
                  <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{state.devices.find((d) => d.id === l.deviceId)?.name}</div><div className="text-xs text-slate-500">HACCP temperatura izvan raspona</div></div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600"><ThermometerSnowflake size={14} /> {l.temp.toLocaleString("hr-HR")} °C</span>
                </button>
              ))}
              {haccpMissing.length > 0 && (
                <button onClick={() => navigate("/app/haccp")} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50">
                  <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">Danas nije izmjereno: {haccpMissing.map((d) => d.name).join(", ")}</div><div className="text-xs text-slate-500">HACCP evidencija</div></div>
                  <ThermometerSnowflake size={16} className="text-amber-600" />
                </button>
              )}
              {alertCount === 0 && <div className="px-5 py-8 text-center text-sm text-slate-500">Sve je unutar cilja.</div>}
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

      <Card className="mt-6">
        <SectionTitle icon={<Sparkles size={18} />} title="Menu engineering" right={<span className="text-xs text-slate-400">marža × prodaja, zadnjih 30 dana</span>} />
        <MenuEngineering rows={meRows} />
      </Card>

      <div className="mt-4 flex flex-wrap items-center gap-4 px-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> do 28 %</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> 28–35 %</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" /> iznad 35 %</span>
      </div>
    </>
  );
}
