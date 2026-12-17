import { Camera, Check, ClipboardPaste, FileCode2, Pencil, Plus, Receipt, Search, Trash2, Upload, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useStore } from "../store";
import type { AllergenId, Ingredient, Unit } from "../lib/types";
import { ALLERGENS, UNITS } from "../lib/constants";
import { dishMetrics, priceChangePct } from "../lib/calc";
import { eur, hrDate, qty, signedPct, uid, todayIso } from "../lib/format";
import { InvoiceParseError, matchIngredient, parseUblInvoice, type ParsedInvoice } from "../lib/ubl";
import { SAMPLE_INVOICE_XML } from "../lib/sample";
import { ocrService } from "../services/ocr";
import { AllergenBadges, Card, Empty, Field, Modal, NumInput, PageHeader, SectionTitle } from "../components/ui";

type Mapping = string | "new" | "skip";

function InvoiceImport() {
  const { state, update, toast, prices } = useStore();
  const [xml, setXml] = useState("");
  const [showPaste, setShowPaste] = useState(false);
  const [inv, setInv] = useState<ParsedInvoice | null>(null);
  const [map, setMap] = useState<Mapping[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = (text: string) => {
    setError(null);
    try {
      const p = parseUblInvoice(text);
      setInv(p);
      setMap(p.lines.map((l) => matchIngredient(l.name, state.ingredients)?.id ?? "new"));
      setShowPaste(false);
    } catch (e) {
      setInv(null);
      setError(e instanceof InvoiceParseError ? e.message : "Datoteku nije moguće pročitati kao XML eRačun.");
    }
  };

  const apply = () => {
    if (!inv) return;
    const touched = new Set<string>();
    let created = 0;
    const ings = state.ingredients.map((i) => ({ ...i }));
    inv.lines.forEach((l, idx) => {
      const m = map[idx];
      if (m === "skip") return;
      const price = Math.round(l.unitPrice * 10000) / 10000;
      if (m === "new") {
        const id = uid();
        ings.push({ id, name: l.name, category: "Ostalo", unit: l.unit, price, prevPrice: price, supplier: inv.supplier, allergens: [], updatedAt: inv.date || todayIso() });
        touched.add(id);
        created++;
        return;
      }
      const i = ings.find((x) => x.id === m);
      if (!i) return;
      i.prevPrice = i.price;
      i.price = price;
      i.supplier = inv.supplier;
      i.updatedAt = inv.date || todayIso();
      touched.add(i.id);
    });
    update((st) => ({ ...st, ingredients: ings }));
    const affected = state.dishes.filter((d) => d.lines.some((l) => touched.has(l.ingredientId))).length;
    toast(`Ažurirano ${touched.size - created} cijena, ${created} novih namirnica. Preračunato ${affected} normativa.`);
    setInv(null);
    setXml("");
  };

  const byId = new Map(state.ingredients.map((i) => [i.id, i]));
  const affectedDishes = inv
    ? state.dishes.filter((d) => d.lines.some((l) => map.includes(l.ingredientId)))
    : [];

  return (
    <Card>
      <SectionTitle icon={<FileCode2 size={18} />} title="Uvoz eRačuna (UBL 2.1 XML)" right={<span className="hidden text-xs text-slate-400 sm:inline">HRN EN 16931</span>} />
      <div className="p-5">
        {!inv && (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <button className="btn-primary h-auto flex-col py-4" onClick={() => fileRef.current?.click()}>
                <Upload size={20} /> Učitaj .xml datoteku
              </button>
              <button className="btn-ghost h-auto flex-col py-4" onClick={() => setShowPaste((v) => !v)}>
                <ClipboardPaste size={20} /> Zalijepi XML
              </button>
              <button className="btn-ghost h-auto flex-col py-4" onClick={() => load(SAMPLE_INVOICE_XML)}>
                <Receipt size={20} /> Učitaj primjer eRačuna (XML)
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".xml,application/xml,text/xml"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) load(await f.text());
                e.target.value = "";
              }}
            />
            {showPaste && (
              <div className="mt-4">
                <textarea className="input h-40 font-mono text-xs" placeholder="<Invoice xmlns=…>" value={xml} onChange={(e) => setXml(e.target.value)} />
                <div className="mt-2 flex justify-end">
                  <button className="btn-primary" disabled={!xml.trim()} onClick={() => load(xml)}>
                    Pročitaj eRačun
                  </button>
                </div>
              </div>
            )}
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <Camera size={14} />
              Fotografija računa: {ocrService.available ? "dostupno" : "dolazi u sljedećoj verziji"}.
            </div>
          </>
        )}
        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {error}
          </div>
        )}

        {inv && (
          <div>
            <div className="mb-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
              <div><div className="label">Dobavljač</div><div className="font-medium text-ink">{inv.supplier}</div></div>
              <div><div className="label">Broj računa</div><div className="font-medium text-ink">{inv.number || "–"}</div></div>
              <div><div className="label">Datum</div><div className="font-medium text-ink">{hrDate(inv.date)}</div></div>
            </div>
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead className="border-y border-slate-100 bg-slate-50/60">
                  <tr><th className="th">Stavka</th><th className="th">Količina</th><th className="th">Namirnica</th><th className="th text-right">Stara</th><th className="th text-right">Nova</th><th className="th text-right">Promjena</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inv.lines.map((l, idx) => {
                    const m = map[idx];
                    const ex = m !== "new" && m !== "skip" ? byId.get(m) : undefined;
                    const ch = ex ? priceChangePct(ex.price, l.unitPrice) : 0;
                    return (
                      <tr key={idx} className={m === "skip" ? "opacity-40" : ""}>
                        <td className="td font-medium text-ink">{l.name}</td>
                        <td className="td tabular-nums text-slate-600">{qty(l.quantity)} {l.unit}</td>
                        <td className="td">
                          <select className="input py-1.5" value={m} onChange={(e) => setMap((mm) => mm.map((x, i) => (i === idx ? e.target.value : x)))}>
                            <option value="new">+ Nova namirnica</option>
                            <option value="skip">Preskoči</option>
                            {state.ingredients.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
                          </select>
                        </td>
                        <td className="td text-right tabular-nums text-slate-500">{ex ? eur(ex.price) : "–"}</td>
                        <td className="td text-right font-semibold tabular-nums text-ink">{eur(l.unitPrice)}<span className="text-xs font-normal text-slate-400">/{l.unit}</span></td>
                        <td className={`td text-right font-semibold tabular-nums ${ch > 0 ? "text-rose-600" : ch < 0 ? "text-emerald-600" : "text-slate-400"}`}>{ex ? signedPct(ch) : "nova"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {affectedDishes.length > 0 && (
              <div className="mt-4 rounded-xl border border-teal-deep/10 bg-teal-soft/60 px-4 py-3 text-sm text-teal-deep">
                Promjena utječe na {affectedDishes.length} normativa: {affectedDishes.slice(0, 6).map((d) => d.name).join(", ")}
                {affectedDishes.length > 6 ? "…" : ""}. Trenutni food cost: {affectedDishes.slice(0, 3).map((d) => `${d.name} ${dishMetrics(d, prices).foodCostPct.toFixed(1).replace(".", ",")} %`).join(" · ")}
              </div>
            )}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button className="btn-ghost" onClick={() => setInv(null)}><X size={16} /> Odustani</button>
              <button className="btn-primary" onClick={apply}><Check size={16} /> Primijeni cijene i preračunaj</button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

const blank = (): Ingredient => ({ id: "", name: "", category: "", unit: "kg", price: 0, prevPrice: 0, supplier: "", allergens: [] });

export function IngredientModal({ value, onClose }: { value: Ingredient | null; onClose: () => void }) {
  const { update, toast } = useStore();
  const [f, setF] = useState<Ingredient>(value ?? blank());
  const isNew = !value?.id;
  const toggle = (a: AllergenId) => setF((x) => ({ ...x, allergens: x.allergens.includes(a) ? x.allergens.filter((y) => y !== a) : [...x.allergens, a] }));
  const save = () => {
    if (!f.name.trim()) return;
    const item = { ...f, name: f.name.trim(), id: f.id || uid(), updatedAt: todayIso(), prevPrice: isNew && !f.prevPrice ? f.price : f.prevPrice };
    update((s) => ({ ...s, ingredients: isNew ? [...s.ingredients, item] : s.ingredients.map((i) => (i.id === item.id ? item : i)) }));
    toast(isNew ? "Namirnica dodana." : "Namirnica spremljena.");
    onClose();
  };
  return (
    <Modal open onClose={onClose} title={isNew ? "Nova namirnica" : "Uredi namirnicu"} footer={<><button className="btn-ghost" onClick={onClose}>Odustani</button><button className="btn-primary" disabled={!f.name.trim()} onClick={save}>Spremi</button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Naziv" className="sm:col-span-2"><input className="input" autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Kategorija"><input className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} placeholder="npr. Riba" /></Field>
        <Field label="Jedinica">
          <select className="input" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value as Unit })}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select>
        </Field>
        <Field label="Trenutna cijena (€ / jed., bez PDV-a)"><NumInput value={f.price} onChange={(n) => setF({ ...f, price: n })} min={0} /></Field>
        <Field label="Prethodna cijena (€)"><NumInput value={f.prevPrice} onChange={(n) => setF({ ...f, prevPrice: n })} min={0} /></Field>
        <Field label="Dobavljač" className="sm:col-span-2"><input className="input" value={f.supplier} onChange={(e) => setF({ ...f, supplier: e.target.value })} /></Field>
      </div>
      <div className="mt-5">
        <div className="label">Alergeni (EU 14)</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ALLERGENS.map((a, i) => (
            <label key={a.id} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${f.allergens.includes(a.id) ? "border-teal-deep bg-teal-soft text-teal-deep" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
              <input type="checkbox" className="accent-[#0B3B3C]" checked={f.allergens.includes(a.id)} onChange={() => toggle(a.id)} />
              <span className="font-semibold">{i + 1}</span> {a.short}
            </label>
          ))}
        </div>
      </div>
    </Modal>
  );
}

export default function Namirnice() {
  const { state, update, toast } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [edit, setEdit] = useState<Ingredient | null | undefined>(undefined);
  const cats = useMemo(() => [...new Set(state.ingredients.map((i) => i.category).filter(Boolean))].sort(), [state.ingredients]);
  const list = state.ingredients
    .filter((i) => (!cat || i.category === cat) && (!q || i.name.toLowerCase().includes(q.toLowerCase()) || i.supplier.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.name.localeCompare(b.name, "hr"));

  const remove = (i: Ingredient) => {
    const used = state.dishes.filter((d) => d.lines.some((l) => l.ingredientId === i.id));
    const msg = used.length ? `"${i.name}" se koristi u ${used.length} normativa. Ukloniti je i iz njih?` : `Obrisati "${i.name}"?`;
    if (!confirm(msg)) return;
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
      <PageHeader title="eRačun i namirnice" subtitle="Učitajte XML eRačun dobavljača. Cijene se ažuriraju, a svi normativi se odmah preračunavaju." actions={<button className="btn-primary" onClick={() => setEdit(null)}><Plus size={16} /> Nova namirnica</button>} />
      <InvoiceImport />

      <Card className="mt-6">
        <SectionTitle title={`Namirnice (${state.ingredients.length})`} />
        <div className="flex flex-col gap-2 border-b border-slate-100 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Traži namirnicu ili dobavljača" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input sm:w-56" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Sve kategorije</option>
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {list.length === 0 ? (
          <Empty icon={<Receipt size={20} />} title="Nema namirnica" text="Dodajte namirnicu ručno ili učitajte eRačun." action={<button className="btn-primary" onClick={() => setEdit(null)}><Plus size={16} /> Nova namirnica</button>} />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead className="bg-slate-50/60"><tr><th className="th">Naziv</th><th className="th">Dobavljač</th><th className="th text-right">Cijena</th><th className="th text-right">Promjena</th><th className="th">Alergeni</th><th className="th" /></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {list.map((i) => {
                    const ch = priceChangePct(i.prevPrice, i.price);
                    return (
                      <tr key={i.id} className="hover:bg-slate-50/60">
                        <td className="td"><div className="font-medium text-ink">{i.name}</div><div className="text-xs text-slate-400">{i.category || "–"} · {hrDate(i.updatedAt)}</div></td>
                        <td className="td text-slate-600">{i.supplier || "–"}</td>
                        <td className="td text-right font-semibold tabular-nums">{eur(i.price)}<span className="text-xs font-normal text-slate-400">/{i.unit}</span></td>
                        <td className={`td text-right text-xs font-semibold tabular-nums ${ch > 0 ? "text-rose-600" : ch < 0 ? "text-emerald-600" : "text-slate-400"}`}>{Math.abs(ch) < 0.05 ? "–" : signedPct(ch)}</td>
                        <td className="td"><AllergenBadges ids={i.allergens} compact /></td>
                        <td className="td text-right whitespace-nowrap">
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => setEdit(i)} aria-label="Uredi"><Pencil size={16} /></button>
                          <button className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" onClick={() => remove(i)} aria-label="Obriši"><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 md:hidden">
              {list.map((i) => {
                const ch = priceChangePct(i.prevPrice, i.price);
                return (
                  <button key={i.id} onClick={() => setEdit(i)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-ink">{i.name}</div>
                      <div className="truncate text-xs text-slate-400">{i.supplier || i.category || "–"}</div>
                    </div>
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
      {edit !== undefined && <IngredientModal value={edit} onClose={() => setEdit(undefined)} />}
    </>
  );
}
