import { ArrowRight, Camera, Check, ClipboardPaste, FileCode2, History, Pencil, Plus, Receipt, ScanLine, Search, Trash2, Truck, Upload, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../store";
import type { AllergenId, Ingredient, Unit } from "../lib/types";
import { ALLERGENS, UNITS } from "../lib/constants";
import { priceChangePct } from "../lib/calc";
import { eur, hrDate, localTodayIso, pct, qty, signedPct, uid } from "../lib/format";
import { InvoiceParseError, matchIngredient, parseUblInvoice, type ParsedInvoice } from "../lib/ubl";
import { applyInvoice, type ImpactRow, type LineMapping } from "../lib/applyInvoice";
import { ocrStatus, readInvoicePhoto } from "../services/ocr";
import { testOcrInvoice } from "../lib/testOcr";
import { planLimits } from "../lib/plans";
import { restoranInvoiceXml } from "../demo/restoran";
import { hotelInvoiceXml } from "../demo/hotel";
import { SUP } from "../demo/catalog";
import { AllergenBadges, Card, Empty, FcBadge, Field, Modal, NumInput, PageHeader, PriceChart, SectionTitle, Sparkline } from "../components/ui";
import { scrollToId, useTour } from "../components/useTour";

function InvoiceReview({ inv, source, onClose }: { inv: ParsedInvoice; source: "xml" | "foto"; onClose: (impact: ImpactRow[] | null) => void }) {
  const { state, replace, toast } = useStore();
  const [map, setMap] = useState<LineMapping[]>(() => inv.lines.map((l) => matchIngredient(l.name, state.ingredients)?.id ?? "new"));
  const byId = new Map(state.ingredients.map((i) => [i.id, i]));
  const apply = () => {
    const r = applyInvoice(state, inv, map, source, localTodayIso());
    replace(r.next);
    toast(`Ažurirano ${r.updated} cijena, ${r.created} novih namirnica. Preračunato ${r.impact.length} normativa.`);
    onClose(r.impact);
  };
  return (
    <div>
      <div className="mb-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-4">
        <div><div className="label">Dobavljač</div><div className="font-medium text-ink">{inv.supplier}</div></div>
        <div><div className="label">Broj računa</div><div className="font-medium text-ink">{inv.number || "–"}</div></div>
        <div><div className="label">Datum</div><div className="font-medium text-ink">{hrDate(inv.date)}</div></div>
        <div><div className="label">Izvor</div><div className="font-medium text-ink">{source === "xml" ? "eRačun XML" : "Fotografija računa"}</div></div>
      </div>
      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[680px]">
          <thead className="border-y border-line bg-slate-50/60"><tr><th className="th">Stavka</th><th className="th">Količina</th><th className="th">Namirnica</th><th className="th text-right">Stara</th><th className="th text-right">Nova</th><th className="th text-right">Promjena</th></tr></thead>
          <tbody className="divide-y divide-line">
            {inv.lines.map((l, idx) => {
              const m = map[idx];
              const ex = m !== "new" && m !== "skip" ? byId.get(m) : undefined;
              const ch = ex ? priceChangePct(ex.price, l.unitPrice) : 0;
              return (
                <tr key={idx} className={m === "skip" ? "opacity-40" : ch >= 5 ? "bg-rose-50/40" : ""}>
                  <td className="td font-medium text-ink">{l.name}</td>
                  <td className="td tabular-nums text-slate-600">{qty(l.quantity)} {l.unit}</td>
                  <td className="td">
                    <select className="input py-1.5" value={m} onChange={(e) => setMap((mm) => mm.map((x, i) => (i === idx ? e.target.value : x)))} aria-label={`Namirnica za ${l.name}`}>
                      <option value="new">+ Nova namirnica</option>
                      <option value="skip">Preskoči</option>
                      {state.ingredients.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
                    </select>
                  </td>
                  <td className="td text-right tabular-nums text-slate-500">{ex ? eur(ex.price) : "–"}</td>
                  <td className="td text-right font-semibold tabular-nums text-ink">{eur(l.unitPrice)}<span className="text-xs font-normal text-slate-400">/{l.unit}</span></td>
                  <td className={`td text-right font-semibold tabular-nums ${ch > 0.05 ? "text-rose-600" : ch < -0.05 ? "text-emerald-600" : "text-slate-400"}`}>{ex ? (Math.abs(ch) < 0.05 ? "bez promjene" : signedPct(ch)) : "nova"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button className="btn-ghost" onClick={() => onClose(null)}><X size={16} /> Odustani</button>
        <button className="btn-primary" onClick={apply}><Check size={16} /> Primijeni cijene i preračunaj normative</button>
      </div>
    </div>
  );
}

function ImpactPanel({ rows, onClose }: { rows: ImpactRow[]; onClose: () => void }) {
  const { outletLabel } = useStore();
  return (
    <div className="mt-1 animate-rise rounded-xl border border-line bg-canvas p-5">
      <div className="flex items-center justify-between">
        <div className="font-serif text-[20px] text-ink">Utjecaj na normative: {rows.length} jela</div>
        <button className="rounded-md p-1.5 text-muted hover:bg-paper hover:text-ink" onClick={onClose} aria-label="Zatvori"><X size={16} /></button>
      </div>
      {rows.length === 0 ? <p className="mt-2 text-sm text-slate-500">Nijedno jelo ne koristi ažurirane namirnice.</p> : (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {rows.map((r) => (
            <div key={r.dish.id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-paper px-3.5 py-2.5">
              <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{r.dish.name}</div><div className="text-[11px] text-slate-400">{outletLabel(r.dish.outlet)} · marža {eur(r.before.margin)} → {eur(r.after.margin)}</div></div>
              <div className="flex shrink-0 items-center gap-1.5"><FcBadge value={r.before.foodCostPct} /><ArrowRight size={14} className="text-slate-400" /><FcBadge value={r.after.foodCostPct} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const SCAN_LINES = [
  ["Rajčica", 12, "kg", 2.95],
  ["Tikvica", 6, "kg", 2.2],
  ["Limun", 5, "kg", 2.45],
  ["Zelena salata", 4, "kg", 3.2],
  ["Peršin, vezica", 20, "kom", 0.8],
] as const;

function SimulatedScan({ onResult }: { onResult: (inv: ParsedInvoice) => void }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const timers = [setTimeout(() => setPhase(1), 300), ...SCAN_LINES.map((_, i) => setTimeout(() => setPhase(2 + i), 900 + i * 380)), setTimeout(() => setPhase(99), 3100)];
    return () => timers.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (phase !== 99) return;
    onResult({
      supplier: SUP.trznica,
      number: "ZK-" + Math.floor(90000 + Math.random() * 9000),
      date: localTodayIso(),
      currency: "EUR",
      lines: SCAN_LINES.map(([name, q, unit, price]) => ({ name, quantity: q, unit: unit as Unit, unitCode: unit === "kg" ? "KGM" : "H87", unitPrice: price, lineTotal: q * price })),
    });
  }, [phase, onResult]);
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="relative mx-auto w-full max-w-xs overflow-hidden rounded-xl bg-paper p-5 font-mono text-[11px] text-slate-700 border border-line shadow-lg" style={{ transform: "rotate(-1.2deg)" }}>
        <div className="text-center font-bold">{SUP.trznica.toUpperCase()}</div>
        <div className="text-center text-slate-500">fiktivni račun · simulacija</div>
        <div className="my-2 border-t border-dashed border-slate-300" />
        {SCAN_LINES.map(([name, q, unit, price], i) => (
          <div key={name} className={`flex justify-between rounded px-1 transition-colors duration-300 ${phase >= 2 + i ? "bg-emerald-100 text-emerald-900" : ""}`}>
            <span>{name} {q} {unit}</span><span>{(q * price).toFixed(2)}</span>
          </div>
        ))}
        <div className="my-2 border-t border-dashed border-slate-300" />
        <div className="flex justify-between font-bold"><span>UKUPNO EUR</span><span>{SCAN_LINES.reduce((s, [, q, , p]) => s + q * p, 0).toFixed(2)}</span></div>
        {phase >= 1 && phase < 99 && <div className="pointer-events-none absolute inset-x-0 h-10 animate-scan bg-gradient-to-b from-transparent via-emerald-400/40 to-transparent" />}
      </div>
      <div className="flex flex-col justify-center gap-2 text-sm">
        {["Prepoznavanje dokumenta", "Čitanje dobavljača i datuma", "Izdvajanje stavki i cijena", "Povezivanje s namirnicama"].map((t, i) => (
          <div key={t} className="flex items-center gap-2.5">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${phase >= 1 + i * 2 ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"}`}>{phase >= 1 + i * 2 ? <Check size={13} /> : i + 1}</span>
            <span className={phase >= 1 + i * 2 ? "text-ink" : "text-slate-400"}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InvoiceImport() {
  const { state, isDemo } = useStore();
  const [xml, setXml] = useState("");
  const [showPaste, setShowPaste] = useState(false);
  const [inv, setInv] = useState<{ p: ParsedInvoice; source: "xml" | "foto"; test?: boolean } | null>(null);
  const ocrAllowed = isDemo || planLimits(state.settings.plan).photoOcr;
  const [impact, setImpact] = useState<ImpactRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ocrOn, setOcrOn] = useState<boolean | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  useEffect(() => { ocrStatus().then((s) => setOcrOn(s.configured)); }, []);

  const sampleXml = () => (state.kind === "demo-hotel" ? hotelInvoiceXml() : restoranInvoiceXml());
  const load = (text: string) => {
    setError(null);
    setImpact(null);
    try {
      setInv({ p: parseUblInvoice(text), source: "xml" });
      setShowPaste(false);
    } catch (e) {
      setInv(null);
      setError(e instanceof InvoiceParseError ? e.message : "Datoteku nije moguće pročitati kao XML eRačun.");
    }
  };
  useTour(1, () => {
    load(sampleXml());
    scrollToId("uvoz-eracuna");
  });

  const onPhoto = async (f: File) => {
    setError(null);
    setImpact(null);
    setBusy(true);
    try {
      const items = state.ingredients.map((i) => ({ name: i.name, unit: i.unit, price: i.price, supplier: i.supplier }));
      const r = await readInvoicePhoto(f, () => testOcrInvoice(items, localTodayIso(), Math.floor(Math.random() * 1000)));
      setInv({ p: r.invoice, source: "foto", test: r.test });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="scroll-mt-40" >
      <div id="uvoz-eracuna" className="scroll-mt-48" />
      <SectionTitle icon={<FileCode2 size={18} />} title="Uvoz računa dobavljača" right={<span className="hidden text-xs text-slate-400 sm:inline">UBL 2.1 · HRN EN 16931 · fotografija / PDF</span>} />
      <div className="p-5">
        {!inv && !scanning && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button className="btn-primary h-auto flex-col py-4" onClick={() => fileRef.current?.click()}><Upload size={20} /> Učitaj .xml eRačun</button>
              <button className="btn-ghost h-auto flex-col py-4" onClick={() => setShowPaste((v) => !v)}><ClipboardPaste size={20} /> Zalijepi XML</button>
              <button className="btn-ghost h-auto flex-col py-4" onClick={() => load(sampleXml())}><Receipt size={20} /> Učitaj primjer eRačuna (XML)</button>
              {isDemo ? (
                <button className="btn-ghost h-auto flex-col border-forest/30 py-4 text-forest" onClick={() => { setScanning(true); setImpact(null); }}><ScanLine size={20} /> Simuliraj skeniranje fotografije računa</button>
              ) : (
                <button className="btn-ghost h-auto flex-col py-4" disabled={busy} onClick={() => (ocrAllowed ? photoRef.current?.click() : setError("Čitanje računa s fotografije dio je paketa Restoran i Hotel. Paket mijenjaš u Postavkama → Pretplata."))}><Camera size={20} /> {busy ? "Čitam račun…" : "Fotografija ili PDF računa"}</button>
              )}
            </div>
            <input ref={fileRef} type="file" accept=".xml,application/xml,text/xml" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) load(await f.text()); e.target.value = ""; }} />
            <input ref={photoRef} type="file" accept="image/*,application/pdf" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPhoto(f); e.target.value = ""; }} />
            {showPaste && (
              <div className="mt-4">
                <textarea className="input h-40 font-mono text-xs" placeholder="<Invoice xmlns=…>" value={xml} onChange={(e) => setXml(e.target.value)} aria-label="XML eRačuna" />
                <div className="mt-2 flex justify-end"><button className="btn-primary" disabled={!xml.trim()} onClick={() => load(xml)}>Pročitaj eRačun</button></div>
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5"><Camera size={14} /> Čitanje fotografije: {ocrOn === null ? "provjera…" : ocrOn ? <span className="font-semibold text-emerald-700">uključeno</span> : <span>testni prikaz (automatsko čitanje fotografije uključuje se pri javnom pokretanju)</span>}</span>
              {isDemo && <span>U simulaciji se fotografija ne šalje nikamo.</span>}
            </div>
          </>
        )}
        {scanning && <SimulatedScan onResult={(p) => { setScanning(false); setInv({ p, source: "foto" }); }} />}
        {error && <div className="mt-4 rounded-lg border border-line bg-paper px-4 py-3 text-sm text-terra border-l-2 border-l-terra" role="alert">{error}</div>}
        {inv?.test && <div className="mb-4 rounded-lg border border-line border-l-2 border-l-ochre bg-paper px-4 py-3 text-sm text-ink" data-test-ocr><b>Testni prikaz računa.</b> Stavke su složene od tvojih namirnica s cijenom višom 7 %, a ne pročitane s fotografije. Ovako izgleda tijek: pregledaj, poveži i primijeni.</div>}
        {inv && <InvoiceReview inv={inv.p} source={inv.source} onClose={(r) => { setInv(null); setXml(""); setImpact(r); }} />}
        {impact && <ImpactPanel rows={impact} onClose={() => setImpact(null)} />}
      </div>
    </Card>
  );
}

const blank = (): Ingredient => ({ id: "", name: "", category: "", unit: "kg", price: 0, prevPrice: 0, supplier: "", allergens: [], history: [], stock: {}, minStock: 0 });

export function IngredientModal({ value, onClose }: { value: Ingredient | null; onClose: () => void }) {
  const { update, toast, state } = useStore();
  const [f, setF] = useState<Ingredient>(value ?? blank());
  const isNew = !value?.id;
  const usedIn = state.dishes.filter((d) => d.lines.some((l) => l.ingredientId === f.id));
  const toggle = (a: AllergenId) => setF((x) => ({ ...x, allergens: x.allergens.includes(a) ? x.allergens.filter((y) => y !== a) : [...x.allergens, a] }));
  const save = () => {
    if (!f.name.trim()) return;
    const today = localTodayIso();
    const priceChanged = !isNew && value && value.price !== f.price;
    const item: Ingredient = {
      ...f,
      name: f.name.trim(),
      id: f.id || uid(),
      updatedAt: today,
      prevPrice: isNew ? f.prevPrice || f.price : priceChanged ? value!.price : f.prevPrice,
      history: isNew ? [{ date: today, price: f.price, supplier: f.supplier }] : priceChanged ? [...f.history, { date: today, price: f.price, supplier: f.supplier }] : f.history,
    };
    update((s) => ({ ...s, ingredients: isNew ? [...s.ingredients, item] : s.ingredients.map((i) => (i.id === item.id ? item : i)) }));
    toast(isNew ? "Namirnica dodana." : "Namirnica spremljena.");
    onClose();
  };
  return (
    <Modal open wide onClose={onClose} title={isNew ? "Nova namirnica" : f.name} footer={<><button className="btn-ghost" onClick={onClose}>Odustani</button><button className="btn-primary" disabled={!f.name.trim()} onClick={save}>Spremi</button></>}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Naziv" className="sm:col-span-2"><input className="input" autoFocus={isNew} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field label="Kategorija"><input className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} placeholder="npr. Povrće" /></Field>
            <Field label="Jedinica"><select className="input" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value as Unit })}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></Field>
            <Field label="Nabavna cijena (€/jed.)"><NumInput value={f.price} onChange={(n) => setF({ ...f, price: n })} min={0} /></Field>
            <Field label="Minimalna zaliha"><NumInput value={f.minStock} onChange={(n) => setF({ ...f, minStock: n })} min={0} /></Field>
            <Field label="Dobavljač" className="sm:col-span-2"><input className="input" value={f.supplier} onChange={(e) => setF({ ...f, supplier: e.target.value })} /></Field>
          </div>
          <div className="mt-5">
            <div className="label">Alergeni (EU 14)</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ALLERGENS.map((a, i) => (
                <label key={a.id} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${f.allergens.includes(a.id) ? "border-teal-deep bg-sand text-teal-deep" : "border-line text-slate-600 hover:bg-tint"}`}>
                  <input type="checkbox" className="accent-forest" checked={f.allergens.includes(a.id)} onChange={() => toggle(a.id)} />
                  <span className="font-semibold">{i + 1}</span> {a.short}
                </label>
              ))}
            </div>
          </div>
        </div>
        <div>
          <div className="label flex items-center gap-1.5"><History size={13} /> Povijest nabavne cijene</div>
          <div className="rounded-xl border border-line p-3"><PriceChart points={f.history} unit={f.unit} /></div>
          {f.history.length > 0 && (
            <div className="mt-3 max-h-40 divide-y divide-line overflow-y-auto rounded-xl border border-line text-sm">
              {[...f.history].reverse().map((h, i) => (
                <div key={i} className="flex justify-between px-3 py-2"><span className="text-slate-500">{hrDate(h.date)} · {h.supplier || "–"}</span><span className="font-semibold tabular-nums">{eur(h.price)}</span></div>
              ))}
            </div>
          )}
          {!isNew && <div className="mt-3 text-xs text-slate-500">Koristi se u {usedIn.length} normativa{usedIn.length ? ": " + usedIn.slice(0, 5).map((d) => d.name).join(", ") : "."}</div>}
        </div>
      </div>
    </Modal>
  );
}

function Suppliers() {
  const { state } = useStore();
  const rows = useMemo(() => {
    const m = new Map<string, { name: string; items: number; rising: number; last?: string; total: number }>();
    for (const i of state.ingredients) {
      const k = i.supplier || "Bez dobavljača";
      const r = m.get(k) ?? { name: k, items: 0, rising: 0, total: 0 };
      r.items++;
      if (priceChangePct(i.prevPrice, i.price) >= 2) r.rising++;
      m.set(k, r);
    }
    for (const inv of state.invoices) {
      const r = m.get(inv.supplier) ?? { name: inv.supplier, items: 0, rising: 0, total: 0 };
      r.total += inv.total;
      if (!r.last || inv.date > r.last) r.last = inv.date;
      m.set(inv.supplier, r);
    }
    return [...m.values()].sort((a, b) => b.total - a.total || b.items - a.items);
  }, [state.ingredients, state.invoices]);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <SectionTitle icon={<Truck size={18} />} title="Dobavljači" />
        <div className="divide-y divide-line">
          {rows.map((r) => (
            <div key={r.name} className="flex items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{r.name}</div><div className="text-xs text-slate-400">{r.items} namirnica · zadnji račun {hrDate(r.last)}</div></div>
              <div className="text-right">
                <div className="text-sm font-semibold tabular-nums">{eur(r.total)}</div>
                {r.rising > 0 && <div className="text-[11px] font-semibold text-rose-600">{r.rising} poskupljenja</div>}
              </div>
            </div>
          ))}
          {!rows.length && <div className="px-5 py-8 text-center text-sm text-slate-500">Dobavljači se pojavljuju s prvim računom.</div>}
        </div>
      </Card>
      <Card>
        <SectionTitle icon={<Receipt size={18} />} title="Zadnji računi" />
        <div className="divide-y divide-line">
          {state.invoices.slice(0, 8).map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{i.number} · {i.supplier}</div><div className="text-xs text-slate-400">{hrDate(i.date)} · {i.lines} stavki · {i.source === "xml" ? "eRačun XML" : "fotografija"}</div></div>
              <div className="text-sm font-semibold tabular-nums">{eur(i.total)}</div>
            </div>
          ))}
          {!state.invoices.length && <div className="px-5 py-8 text-center text-sm text-slate-500">Još nema uvezenih računa.</div>}
        </div>
      </Card>
    </div>
  );
}

export default function Namirnice() {
  const { state, update, toast } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [edit, setEdit] = useState<Ingredient | null | undefined>(undefined);
  const cats = useMemo(() => [...new Set(state.ingredients.map((i) => i.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, "hr")), [state.ingredients]);
  const list = state.ingredients
    .filter((i) => (!cat || i.category === cat) && (!q || (i.name + " " + i.supplier).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.name.localeCompare(b.name, "hr"));
  const rising = state.ingredients.filter((i) => priceChangePct(i.prevPrice, i.price) >= 2).length;

  const remove = (i: Ingredient) => {
    const used = state.dishes.filter((d) => d.lines.some((l) => l.ingredientId === i.id));
    if (!confirm(used.length ? `"${i.name}" se koristi u ${used.length} normativa. Ukloniti je i iz njih?` : `Obrisati "${i.name}"?`)) return;
    update((s) => ({
      ...s,
      ingredients: s.ingredients.filter((x) => x.id !== i.id),
      dishes: s.dishes.map((d) => ({ ...d, lines: d.lines.filter((l) => l.ingredientId !== i.id) })),
      breakfast: { ...s.breakfast, items: s.breakfast.items.filter((b) => b.ingredientId !== i.id) },
    }));
    toast("Namirnica obrisana.");
  };

  return (
    <>
      <PageHeader title="eRačun i namirnice" subtitle="Učitaj račun dobavljača i nove cijene odmah sjednu u sve normative." actions={<button className="btn-primary" onClick={() => setEdit(null)}><Plus size={16} /> Nova namirnica</button>} />
      <InvoiceImport />

      <Card className="mt-6">
        <SectionTitle title={`Namirnice (${state.ingredients.length})`} right={rising > 0 ? <span className="text-xs font-semibold text-rose-600">{rising} poskupljenja</span> : undefined} />
        <div className="flex flex-col gap-2 border-b border-line p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Traži namirnicu ili dobavljača" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input sm:w-56" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kategorija">
            <option value="">Sve kategorije</option>
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {list.length === 0 ? (
          <Empty icon={<Receipt size={20} />} title="Nema namirnica" text="Dodaj namirnicu ručno ili učitaj eRačun." action={<button className="btn-primary" onClick={() => setEdit(null)}><Plus size={16} /> Nova namirnica</button>} />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead className="bg-slate-50/60"><tr><th className="th">Naziv</th><th className="th">Dobavljač</th><th className="th text-right">Cijena</th><th className="th">Trend</th><th className="th text-right">Promjena</th><th className="th">Alergeni</th><th className="th" /></tr></thead>
                <tbody className="divide-y divide-line">
                  {list.map((i) => {
                    const ch = priceChangePct(i.prevPrice, i.price);
                    return (
                      <tr key={i.id} className="cursor-pointer hover:bg-tint/60" onClick={() => setEdit(i)}>
                        <td className="td"><div className="font-medium text-ink">{i.name}</div><div className="text-xs text-slate-400">{i.category || "–"} · {hrDate(i.updatedAt)}</div></td>
                        <td className="td max-w-[180px] truncate text-slate-600">{i.supplier || "–"}</td>
                        <td className="td text-right font-semibold tabular-nums">{eur(i.price)}<span className="text-xs font-normal text-slate-400">/{i.unit}</span></td>
                        <td className="td"><Sparkline values={i.history.map((h) => h.price)} /></td>
                        <td className={`td text-right text-xs font-semibold tabular-nums ${ch > 0 ? "text-rose-600" : ch < 0 ? "text-emerald-600" : "text-slate-400"}`}>{Math.abs(ch) < 0.05 ? "–" : signedPct(ch)}</td>
                        <td className="td"><AllergenBadges ids={i.allergens} compact /></td>
                        <td className="td whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => setEdit(i)} aria-label="Uredi"><Pencil size={16} /></button>
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" onClick={() => remove(i)} aria-label="Obriši"><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-line md:hidden">
              {list.map((i) => {
                const ch = priceChangePct(i.prevPrice, i.price);
                return (
                  <button key={i.id} onClick={() => setEdit(i)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
                    <div className="min-w-0"><div className="truncate font-medium text-ink">{i.name}</div><div className="truncate text-xs text-slate-400">{i.supplier || i.category || "–"}</div></div>
                    <Sparkline values={i.history.map((h) => h.price)} width={60} />
                    <div className="text-right">
                      <div className="font-semibold tabular-nums">{eur(i.price)}<span className="text-xs font-normal text-slate-400">/{i.unit}</span></div>
                      {Math.abs(ch) >= 0.05 && <div className={`text-xs font-semibold ${ch > 0 ? "text-rose-600" : "text-emerald-600"}`}>{signedPct(ch)}</div>}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </Card>
      <div className="mt-6"><Suppliers /></div>
      <p className="mt-4 text-xs text-slate-400">Promjena cijene računa se prema prethodnoj nabavnoj cijeni. Prosječno poskupljenje svih namirnica: {pct(state.ingredients.length ? state.ingredients.reduce((s, i) => s + priceChangePct(i.prevPrice, i.price), 0) / state.ingredients.length : 0)}.</p>
      {edit !== undefined && <IngredientModal value={edit} onClose={() => setEdit(undefined)} />}
    </>
  );
}
