import { BookOpen, Database, Download, FileJson, FileSpreadsheet, FileCode2, RotateCcw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useStore, sampleState } from "../store";
import { OUTLET_LABEL } from "../lib/constants";
import { inheritedAllergens } from "../lib/calc";
import { buildCsv, buildXml, cjenikFileName } from "../lib/cjenik";
import { downloadText } from "../lib/download";
import { eur, todayIso } from "../lib/format";
import { validateState } from "../services/storage";
import type { Settings } from "../lib/types";
import { AllergenBadges, Card, Empty, Field, NumInput, PageHeader, SectionTitle } from "../components/ui";
import { ALLERGENS } from "../lib/constants";

export default function Jelovnik() {
  const { state, update, replace, outlet, toast } = useStore();
  const [seq, setSeq] = useState(1);
  const fileRef = useRef<HTMLInputElement>(null);
  const dishes = state.dishes.filter((d) => outlet === "all" || d.outlet === outlet).sort((a, b) => a.outlet.localeCompare(b.outlet) || a.category.localeCompare(b.category, "hr") || a.name.localeCompare(b.name, "hr"));
  const s = state.settings;
  const setS = (patch: Partial<Settings>) => update((st) => ({ ...st, settings: { ...st.settings, ...patch } }));

  const exportCjenik = (kind: "csv" | "xml") => {
    const at = new Date();
    const name = cjenikFileName(s, outlet, seq, at, kind);
    if (kind === "csv") downloadText(name, buildCsv(dishes), "text/csv;charset=utf-8");
    else downloadText(name, buildXml(dishes, s, at), "application/xml;charset=utf-8");
    setSeq((n) => n + 1);
    toast(`Preuzeto: ${name}`);
  };

  return (
    <>
      <PageHeader
        title="Jelovnik i cjenik"
        subtitle="Aktualna i bazna cijena za svaku stavku. CSV i XML cjenik za objavu na webu (Pravilnik, NN 132/2026)."
        actions={
          <>
            <button className="btn-primary" disabled={!dishes.length} onClick={() => exportCjenik("csv")}><FileSpreadsheet size={16} /> Preuzmi CSV cjenik</button>
            <button className="btn-ghost" disabled={!dishes.length} onClick={() => exportCjenik("xml")}><FileCode2 size={16} /> Preuzmi XML cjenik</button>
          </>
        }
      />
      <Card>
        <SectionTitle icon={<BookOpen size={18} />} title={`Jelovnik · ${outlet === "all" ? "sva prodajna mjesta" : OUTLET_LABEL[outlet]}`} right={<span className="text-xs text-slate-400">{dishes.length} stavki</span>} />
        {!dishes.length ? (
          <Empty icon={<BookOpen size={20} />} title="Jelovnik je prazan" text="Stavke se pojavljuju čim dodate normativ." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="bg-slate-50/60"><tr><th className="th">Naziv</th><th className="th">Prodajno mjesto</th><th className="th text-right">Cijena</th><th className="th text-right">Bazna cijena 10. 9. 2026.</th><th className="th text-right">PDV</th><th className="th">Alergeni</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {dishes.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/60">
                    <td className="td"><div className="font-medium text-ink">{d.name}</div><div className="text-xs text-slate-400">{d.category || "–"}</div></td>
                    <td className="td text-slate-600">{OUTLET_LABEL[d.outlet]}</td>
                    <td className="td text-right font-semibold tabular-nums">{eur(d.price)}</td>
                    <td className={`td text-right tabular-nums ${d.basePrice !== d.price ? "text-slate-700" : "text-slate-400"}`}>{eur(d.basePrice)}</td>
                    <td className="td text-right tabular-nums text-slate-500">{d.vat} %</td>
                    <td className="td"><AllergenBadges ids={inheritedAllergens(d, state.ingredients)} compact /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-slate-100 px-5 py-3 text-[11px] leading-relaxed text-slate-400">
          Alergeni: {ALLERGENS.map((a, i) => `${i + 1} ${a.short}`).join(" · ")}
        </div>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<FileSpreadsheet size={18} />} title="Podaci za naziv datoteke cjenika" />
          <div className="grid gap-3 p-5 sm:grid-cols-2">
            <Field label="Naziv objekta"><input className="input" value={s.businessName} onChange={(e) => setS({ businessName: e.target.value })} /></Field>
            <Field label="OIB"><input className="input" inputMode="numeric" maxLength={11} value={s.oib} onChange={(e) => setS({ oib: e.target.value.replace(/\D/g, "") })} /></Field>
            <Field label="Vrsta objekta"><input className="input" value={s.objectType} onChange={(e) => setS({ objectType: e.target.value })} placeholder="npr. Restoran" /></Field>
            <Field label="Oznaka prodajnog mjesta"><input className="input" value={s.outletCode} onChange={(e) => setS({ outletCode: e.target.value })} /></Field>
            <Field label="Adresa" className="sm:col-span-2"><input className="input" value={s.address} onChange={(e) => setS({ address: e.target.value })} /></Field>
            <Field label="Ciljani food cost (%)"><NumInput value={s.targetFoodCost} step="1" min={1} onChange={(n) => setS({ targetFoodCost: n })} /></Field>
            <Field label="Broj pohrane (sljedeći)"><NumInput value={seq} step="1" min={1} onChange={(n) => setSeq(Math.max(1, Math.round(n)))} /></Field>
            <p className="text-xs leading-relaxed text-slate-500 sm:col-span-2">
              CSV: UTF-8 s BOM-om, stupci odvojeni točkom-zarezom (naziv usluge, aktualna cijena, posebni oblik prodaje, bazna cijena). Prije objave provjerite strukturu i naziv datoteke prema Pravilniku o načinu objave cjenika (NN 132/2026).
            </p>
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Database size={18} />} title="Sigurnosna kopija" />
          <div className="space-y-3 p-5">
            <p className="text-sm text-slate-500">Podaci su spremljeni samo u ovom pregledniku. Redovito preuzmite kopiju.</p>
            <button
              className="btn-primary w-full"
              onClick={() => {
                downloadText(`horevio-kopija-${todayIso()}.json`, JSON.stringify(state, null, 2), "application/json");
                toast("Sigurnosna kopija preuzeta.");
              }}
            >
              <Download size={16} /> Izvoz JSON sigurnosne kopije
            </button>
            <button className="btn-ghost w-full" onClick={() => fileRef.current?.click()}><Upload size={16} /> Uvoz JSON sigurnosne kopije</button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const next = validateState(JSON.parse(await f.text()));
                  if (confirm("Zamijeniti sve trenutne podatke podacima iz kopije?")) {
                    replace(next);
                    toast("Kopija vraćena.");
                  }
                } catch (err) {
                  alert(err instanceof Error ? err.message : "Neispravna datoteka.");
                }
              }}
            />
            <button
              className="btn w-full text-slate-500 hover:bg-slate-50"
              onClick={() => {
                if (confirm("Vratiti primjer podataka? Trenutni podaci bit će zamijenjeni.")) {
                  replace(sampleState());
                  toast("Primjer podataka vraćen.");
                }
              }}
            >
              <RotateCcw size={16} /> Vrati primjer podataka
            </button>
            <div className="flex items-center gap-2 pt-1 text-xs text-slate-400"><FileJson size={14} /> {state.ingredients.length} namirnica · {state.dishes.length} normativa · {state.waste.length} unosa otpada</div>
          </div>
        </Card>
      </div>
    </>
  );
}
