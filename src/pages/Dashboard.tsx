import type { Outlet } from "../lib/types";
import { ArrowRight } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useStore } from "../store";
import { breakfastTotals, dishMetrics, fcStatus, priceChangePct } from "../lib/calc";
import { menuEngineering, ME_LABEL, type MeClass } from "../lib/engineering";
import { isLowStock, stockIn, stockValue } from "../lib/stock";
import { logStatus, missingToday } from "../lib/haccp";
import { daysAgoIso, eur, localTodayIso, pct, signedPct } from "../lib/format";
import { Card, Empty, Kpi, KpiStrip, SectionTitle, fcBarColor } from "../components/ui";
import { navigate } from "../router";

function Bar({ label, sub, value, max }: { label: string; sub?: string; value: number; max: number }) {
  const w = Math.max(2, Math.min(100, (value / max) * 100));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2">
      <div className="truncate text-[14px] text-ink">{label} {sub && <span className="text-[12px] text-muted">· {sub}</span>}</div>
      <div className="num text-right text-[14px] font-semibold text-ink">{pct(value)}</div>
      <div className="col-span-2 h-1 bg-sand">
        <div className={`h-full ${fcBarColor(value)} transition-all duration-700`} style={{ width: `${w}%` }} />
      </div>
    </div>
  );
}

const ME_DOT: Record<MeClass, { fill: string; stroke: string }> = {
  nosioci: { fill: "rgb(var(--c-forest))", stroke: "rgb(var(--c-forest))" },
  popularna: { fill: "rgb(var(--c-muted))", stroke: "rgb(var(--c-muted))" },
  potencijal: { fill: "rgb(var(--c-white))", stroke: "rgb(var(--c-forest))" },
  prerada: { fill: "rgb(var(--c-white))", stroke: "rgb(var(--c-muted))" },
};

function MenuEngineering({ rows: allRows }: { rows: { id: string; name: string; margin: number; sales: number; outlet: Outlet }[] }) {
  const { outletLabel } = useStore();
  const [hover, setHover] = useState<string | null>(null);
  // Analiza se računa unutar jedne ponude: hrana i piće se ne miješaju.
  const groupsAvail = useMemo(() => {
    const count = new Map<Outlet, number>();
    allRows.forEach((r) => count.set(r.outlet, (count.get(r.outlet) ?? 0) + 1));
    return [...count.entries()].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([o]) => o);
  }, [allRows]);
  const [grp, setGrp] = useState<Outlet | null>(null);
  const active = grp && groupsAvail.includes(grp) ? grp : groupsAvail[0] ?? null;
  const rows = useMemo(() => (active ? allRows.filter((r) => r.outlet === active) : allRows), [allRows, active]);
  const me = useMemo(() => menuEngineering(rows), [rows]);
  if (rows.length < 3) return <Empty title="Premalo podataka" text="Za analizu trebaju barem 3 jela s upisanom prodajom (broj porcija u 30 dana)." />;
  const names = new Map(rows.map((r) => [r.id, r.name]));
  const W = 560, H = 320, P = 40;
  const maxShare = Math.max(...me.rows.map((r) => r.share), me.popThreshold) * 1.1;
  const margins = me.rows.map((r) => r.margin);
  const minM = Math.min(0, ...margins), maxM = Math.max(...margins) * 1.1;
  const x = (s: number) => P + (s / maxShare) * (W - P * 2);
  const y = (m: number) => H - P - ((m - minM) / (maxM - minM || 1)) * (H - P * 2);
  const tx = x(me.popThreshold), ty = y(me.avgMargin);
  const groups = (["nosioci", "popularna", "potencijal", "prerada"] as MeClass[]).map((c) => ({ c, items: me.rows.filter((r) => r.cls === c).sort((a, b) => b.sales - a.sales) }));
  const lbl = { fontSize: 11, fill: "rgb(var(--c-muted))", fontFamily: "JetBrains Mono, monospace", letterSpacing: "0.12em" } as const;

  return (
    <div className="grid gap-8 p-5 md:p-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div>
        {groupsAvail.length > 1 && (
          <div className="no-scrollbar mb-4 flex gap-5 overflow-x-auto border-b border-line">
            {groupsAvail.map((o) => (
              <button key={o} onClick={() => setGrp(o)} className={`-mb-px whitespace-nowrap border-b pb-2 text-[13px] font-semibold transition-colors ${active === o ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}>{outletLabel(o)}</button>
            ))}
          </div>
        )}
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Zarada i prodaja po jelu">
          <line x1={P} x2={P} y1={P - 10} y2={H - P} stroke="rgb(var(--c-ink))" strokeWidth={1} />
          <line x1={P} x2={W - P + 10} y1={H - P} y2={H - P} stroke="rgb(var(--c-ink))" strokeWidth={1} />
          <line x1={tx} x2={tx} y1={P - 10} y2={H - P} stroke="rgb(var(--c-stone-300))" strokeWidth={1} />
          <line x1={P} x2={W - P + 10} y1={ty} y2={ty} stroke="rgb(var(--c-stone-300))" strokeWidth={1} />
          <text x={W - P + 6} y={P + 4} textAnchor="end" {...lbl}>NOSIOCI ZARADE</text>
          <text x={P + 10} y={P + 4} {...lbl}><tspan x={P + 10}>SKRIVENI</tspan><tspan x={P + 10} dy={13}>POTENCIJAL</tspan></text>
          <text x={W - P + 6} y={H - P - 23} textAnchor="end" {...lbl}><tspan x={W - P + 6}>POPULARNA,</tspan><tspan x={W - P + 6} dy={13}>SLABA MARŽA</tspan></text>
          <text x={P + 10} y={H - P - 23} {...lbl}><tspan x={P + 10}>ZA PRERADU</tspan><tspan x={P + 10} dy={13}>ILI MICANJE</tspan></text>
          <text x={W - P + 10} y={H - 12} textAnchor="end" fontSize="10.5" fill="rgb(var(--c-muted))">popularnost, udio prodaje →</text>
          <text x={14} y={P - 2} fontSize="10.5" fill="rgb(var(--c-muted))" transform={`rotate(-90 14 ${P - 2})`} textAnchor="end">marža po porciji →</text>
          {me.rows.map((r) => (
            <g key={r.id} onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)} style={{ cursor: "pointer" }}>
              <circle cx={x(r.share)} cy={y(r.margin)} r={hover === r.id ? 6.5 : 4.5} fill={ME_DOT[r.cls].fill} stroke={ME_DOT[r.cls].stroke} strokeWidth={1.4} />
              {hover === r.id && (
                <g>
                  <rect x={Math.min(x(r.share) + 10, W - 196)} y={y(r.margin) - 30} width={186} height={24} rx={4} fill="rgb(var(--c-ink))" />
                  <text x={Math.min(x(r.share) + 18, W - 188)} y={y(r.margin) - 14} fontSize="11" fill="rgb(var(--c-white))">{names.get(r.id)} · {r.margin.toFixed(2).replace(".", ",")} €</text>
                </g>
              )}
            </g>
          ))}
        </svg>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-stoneink">
          <span>Prosječna marža po prodanoj porciji <b className="num font-semibold text-ink">{eur(me.avgMargin)}</b></span>
          <span>Prag popularnosti <b className="num font-semibold text-ink">{pct(me.popThreshold * 100)}</b> udjela</span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-px self-start overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
        {groups.map(({ c, items }) => (
          <div key={c} className="bg-paper p-4">
            <div className="flex items-baseline justify-between">
              <span className="inline-flex items-center gap-2 font-serif text-[19px] text-ink">
                <svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="4" fill={ME_DOT[c].fill} stroke={ME_DOT[c].stroke} strokeWidth="1.4" /></svg>
                {ME_LABEL[c].name}
              </span>
              <span className="num font-mono text-[12px] text-muted">{items.length}</span>
            </div>
            <div className="mt-1.5 text-[12px] leading-snug text-stoneink">{ME_LABEL[c].hint}</div>
            <ul className="mt-3 space-y-1 text-[13px] text-ink">
              {items.slice(0, 4).map((i) => <li key={i.id} className="truncate">{names.get(i.id)}</li>)}
              {items.length > 4 && <li className="text-muted">i još {items.length - 4}</li>}
              {!items.length && <li className="text-muted">—</li>}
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
    { title: "Podaci objekta", text: "Naziv, OIB, prodajna mjesta i ciljani food cost.", path: "/app/postavke" },
    { title: "Namirnice ili eRačun", text: "Učitaj XML eRačun dobavljača ili dodaj namirnice ručno.", path: "/app/namirnice" },
    { title: "Prvi normativ", text: "Sastojci, neto količina i prinos. Food cost se izračuna sam.", path: "/app/normativi" },
  ];
  return (
    <div className="mb-10 grid overflow-hidden rounded-xl border border-line bg-paper md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="p-6 md:p-8">
        <div className="font-serif text-[26px] leading-tight tracking-[-0.015em] text-ink">Tri koraka do prvog food costa</div>
        <ol className="mt-5 border-t border-line">
          {steps.map((s, i) => (
            <li key={s.title} className="border-b border-line">
              <button onClick={() => navigate(s.path)} className="group flex w-full items-start gap-5 py-4 text-left">
                <span className="mt-0.5 font-mono text-[11px] text-muted">0{i + 1}</span>
                <span className="flex-1"><span className="block text-[15px] font-semibold text-ink">{s.title}</span><span className="mt-0.5 block text-[13px] text-stoneink">{s.text}</span></span>
                <ArrowRight size={15} strokeWidth={1.5} className="mt-1 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col justify-center gap-3 border-t border-line bg-canvas p-6 md:border-l md:border-t-0 md:p-8">
        <div className="font-serif text-[22px] leading-tight text-ink">Želiš prvo vidjeti kako radi?</div>
        <p className="text-[13.5px] leading-relaxed text-stoneink">Otvori izmišljeni restoran ili hotel. Tvoji podaci ostaju netaknuti.</p>
        <button className="btn-primary mt-1" onClick={() => switchWorkspace("demo-restoran")}>Otvori primjer restorana</button>
        <button className="btn-ghost" onClick={() => switchWorkspace("demo-hotel")}>Otvori primjer hotela</button>
      </div>
    </div>
  );
}

function AlertRow({ tone, title, sub, right, onClick }: { tone: "ok" | "warn" | "bad"; title: string; sub: string; right?: ReactNode; onClick: () => void }) {
  const dot = { ok: "bg-positive", warn: "bg-ochre", bad: "bg-terra" }[tone];
  return (
    <button onClick={onClick} className="flex w-full items-center justify-between gap-3 border-b border-line px-5 py-3 text-left transition-colors last:border-b-0 hover:bg-tint">
      <span className="flex min-w-0 items-start gap-3">
        <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
        <span className="min-w-0"><span className="block truncate text-[14px] font-medium text-ink">{title}</span><span className="block truncate text-[12px] text-muted">{sub}</span></span>
      </span>
      {right && <span className="num shrink-0 text-[13px] font-semibold">{right}</span>}
    </button>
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

  const healthy = rows.filter((r) => fcStatus(r.m.foodCostPct) === "ok").length;
  const headline = empty ? "Dobro došli." : rows.length === 0 ? "Pregled" : healthy === rows.length ? "Sva jela drže ciljani food cost." : `${healthy} od ${rows.length} jela drži ciljani food cost.`;
  const subline = `${state.settings.businessName || "Moj objekt"}${outlet === "all" ? " · sva prodajna mjesta" : " · " + outletLabel(outlet)} · ciljani food cost ${pct(target, 0)}`;

  return (
    <>
      <div className="mb-10 animate-rise">
        <div className="eyebrow">Pregled</div>
        <h1 className="display mt-3 text-[36px] leading-[1.04] md:text-[48px]">{headline}</h1>
        <p className="mt-3 text-[15px] text-stoneink">{subline}</p>
      </div>
      {empty && <Onboarding />}

      <KpiStrip cols={5}>
        <Kpi label="Prosječni food cost" value={pct(avgFc)} tone={rows.length ? fcStatus(avgFc) : "default"} hint={`${rows.length} jela i pića`} />
        <Kpi label="Prosječna marža" value={eur(avgMargin)} hint="po porciji, bez PDV-a" />
        {hasBreakfast ? (
          <Kpi label="Doručak po gostu" value={eur(bf.perGuest)} tone={state.breakfast.items.length ? (bf.overBudget ? "bad" : "ok") : "default"} hint={`budžet ${eur(state.breakfast.budgetPerGuest)}`} />
        ) : (
          <Kpi label="Vrijednost zalihe" value={eur(stockValue(state.ingredients, outlet))} hint={`${state.ingredients.filter((i) => stockIn(i, outlet) > 0).length} artikala na stanju`} />
        )}
        <Kpi label="Otpad, 30 dana" value={eur(waste)} hint={`${wasteList.length} unosa`} />
        <Kpi label="Jela s normativom" value={rows.length} hint={`od ${state.dishes.length} na jelovniku`} />
      </KpiStrip>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <SectionTitle title="Food cost po jelu" right="od najvišeg" />
          <div className="space-y-5 p-5 md:p-6">
            {topDishes.length ? topDishes.map((r) => <Bar key={r.d.id} label={r.d.name} sub={outletLabel(r.d.outlet)} value={r.m.foodCostPct} max={maxBar} />) : (
              <Empty title="Još nema normativa" text="Dodaj jelo s barem jednim sastojkom i food cost se izračuna sam." action={<button className="btn-primary" onClick={() => navigate("/app/normativi")}>Dodaj normativ</button>} />
            )}
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <SectionTitle title="Traži pažnju" right={<span className="num font-mono">{alertCount}</span>} />
            <div className="max-h-[460px] overflow-y-auto">
              {overTarget.map((r) => <AlertRow key={r.d.id} tone={fcStatus(r.m.foodCostPct) === "bad" ? "bad" : "warn"} title={r.d.name} sub={`food cost iznad cilja · ${outletLabel(r.d.outlet)}`} right={<span className={fcStatus(r.m.foodCostPct) === "bad" ? "text-terra" : "text-ochre"}>{pct(r.m.foodCostPct)}</span>} onClick={() => navigate("/app/normativi")} />)}
              {rising.map(({ i, ch }) => <AlertRow key={i.id} tone="warn" title={i.name} sub={`poskupljenje · ${eur(i.prevPrice)} → ${eur(i.price)} / ${i.unit}`} right={<span className="text-terra">{signedPct(ch)}</span>} onClick={() => navigate("/app/namirnice")} />)}
              {low.map((i) => <AlertRow key={i.id} tone="warn" title={i.name} sub={`niska zaliha · min. ${i.minStock} ${i.unit}`} right={<span className="text-ochre">{stockIn(i, "all").toLocaleString("hr-HR", { maximumFractionDigits: 2 })} {i.unit}</span>} onClick={() => navigate("/app/skladiste")} />)}
              {haccpBad.map((l) => <AlertRow key={l.id} tone="bad" title={`${state.devices.find((d) => d.id === l.deviceId)?.name ?? "Uređaj"}: ${l.temp.toLocaleString("hr-HR")} °C`} sub={`HACCP · izvan raspona · ${l.time}`} onClick={() => navigate("/app/haccp")} />)}
              {haccpMissing.length > 0 && <AlertRow tone="warn" title={`Danas još nije izmjereno: ${haccpMissing.map((d) => d.name).join(", ")}`} sub="HACCP evidencija" onClick={() => navigate("/app/haccp")} />}
              {alertCount === 0 && <div className="px-5 py-10 text-center"><div className="font-serif text-[20px] text-ink">Ništa ne gori.</div><div className="mt-1 text-[13px] text-stoneink">Nema poskupljenja, niskih zaliha ni HACCP odstupanja.</div></div>}
            </div>
          </Card>
          <Card>
            <SectionTitle title="Food cost po prodajnom mjestu" />
            <div className="space-y-5 p-5 md:p-6">
              {byOutlet.length ? byOutlet.map((x) => <Bar key={x.o.id} label={x.o.label} sub={`${x.n} stavki`} value={x.avg} max={maxBar} />) : <div className="text-[13px] text-stoneink">Još nema podataka.</div>}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <SectionTitle title="Zarada i prodaja po jelu" right="marža × prodaja, zadnjih 30 dana" />
        <MenuEngineering rows={meRows} />
      </Card>

      <div className="mt-5 flex flex-wrap items-center gap-5 px-1 text-[12px] text-stoneink">
        <span className="inline-flex items-center gap-2"><span className="h-1 w-4 bg-bar-ok" /> do 28 %</span>
        <span className="inline-flex items-center gap-2"><span className="h-1 w-4 bg-bar-warn" /> 28–35 %</span>
        <span className="inline-flex items-center gap-2"><span className="h-1 w-4 bg-bar-bad" /> iznad 35 %</span>
      </div>
    </>
  );
}
