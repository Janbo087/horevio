import { BookOpen, Check, Eye, FileCode2, FileSpreadsheet, Grid3x3 } from "lucide-react";
import { useState } from "react";
import { useStore } from "../store";
import { ALLERGENS, ALLERGEN_NO } from "../lib/constants";
import { inheritedAllergens } from "../lib/calc";
import { buildCsv, buildXml, cjenikFileName } from "../lib/cjenik";
import { downloadText } from "../lib/download";
import { eur } from "../lib/format";
import { AllergenBadges, Card, Empty, Modal, NumInput, PageHeader, PrintSheet, SectionTitle } from "../components/ui";
import { useTour } from "../components/useTour";
import { navigate } from "../router";

export default function Jelovnik() {
  const { state, outlet, outletLabel, toast } = useStore();
  const [seq, setSeq] = useState(1);
  const [matrix, setMatrix] = useState(false);
  const [preview, setPreview] = useState<{ csvName: string; xmlName: string; csv: string; xml: string } | null>(null);
  const dishes = state.dishes
    .filter((d) => outlet === "all" || d.outlet === outlet)
    .sort((a, b) => a.outlet.localeCompare(b.outlet) || a.category.localeCompare(b.category, "hr") || a.name.localeCompare(b.name, "hr"));
  const s = state.settings;

  const files = () => {
    const at = new Date();
    return { at, csvName: cjenikFileName(s, outlet, seq, at, "csv"), xmlName: cjenikFileName(s, outlet, seq, at, "xml"), csv: buildCsv(dishes), xml: buildXml(dishes, s, at) };
  };
  const exportCjenik = (kind: "csv" | "xml") => {
    const f = files();
    if (kind === "csv") downloadText(f.csvName, f.csv, "text/csv;charset=utf-8");
    else downloadText(f.xmlName, f.xml, "application/xml;charset=utf-8");
    setSeq((n) => n + 1);
    toast(`Preuzeto: ${kind === "csv" ? f.csvName : f.xmlName}`);
  };
  useTour(4, () => {
    const f = files();
    downloadText(f.csvName, f.csv, "text/csv;charset=utf-8");
    setPreview({ csvName: f.csvName, xmlName: f.xmlName, csv: f.csv.replace(/^\uFEFF/, ""), xml: f.xml });
    setSeq((n) => n + 1);
  });

  return (
    <>
      <PageHeader
        title="Jelovnik, alergeni i cjenik"
        subtitle="Aktualna i bazna cijena za svaku stavku, tablica alergena za goste i cjenik u CSV-u i XML-u za objavu po NN 132/2026."
        actions={<>
          <button className="btn-primary" disabled={!dishes.length} onClick={() => exportCjenik("csv")}><FileSpreadsheet size={16} /> Preuzmi CSV cjenik</button>
          <button className="btn-ghost" disabled={!dishes.length} onClick={() => exportCjenik("xml")}><FileCode2 size={16} /> Preuzmi XML cjenik</button>
          <button className="btn-ghost" disabled={!dishes.length} onClick={() => { const f = files(); setPreview({ csvName: f.csvName, xmlName: f.xmlName, csv: f.csv.replace(/^\uFEFF/, ""), xml: f.xml }); }}><Eye size={16} /> Pregled</button>
          <button className="btn-ghost" disabled={!dishes.length} onClick={() => setMatrix(true)}><Grid3x3 size={16} /> Matrica alergena</button>
        </>}
      />
      <Card>
        <SectionTitle icon={<BookOpen size={18} />} title={`Jelovnik · ${outlet === "all" ? "sva prodajna mjesta" : outletLabel(outlet)}`} right={<span className="text-xs text-slate-400">{dishes.length} stavki</span>} />
        {!dishes.length ? <Empty icon={<BookOpen size={20} />} title="Jelovnik je prazan" text="Stavke se pojave čim dodaš normativ." action={<button className="btn-primary" onClick={() => navigate("/app/normativi")}>Dodaj normativ</button>} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="bg-slate-50/60"><tr><th className="th">Naziv</th><th className="th">Prodajno mjesto</th><th className="th text-right">Cijena</th><th className="th text-right">Bazna cijena 10. 9. 2026.</th><th className="th text-right">PDV</th><th className="th">Alergeni</th></tr></thead>
              <tbody className="divide-y divide-line">
                {dishes.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FBFAF7]/60">
                    <td className="td"><div className="font-medium text-ink">{d.name}</div><div className="text-xs text-slate-400">{d.category || "–"}</div></td>
                    <td className="td text-slate-600">{outletLabel(d.outlet)}</td>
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
        <div className="flex flex-col gap-3 border-t border-line px-5 py-3 text-[11px] leading-relaxed text-slate-400 md:flex-row md:items-center md:justify-between">
          <span>Alergeni: {ALLERGENS.map((a, i) => `${i + 1} ${a.short}`).join(" · ")}</span>
          <label className="flex items-center gap-2 whitespace-nowrap text-xs text-slate-500">Broj pohrane <NumInput value={seq} step="1" min={1} className="w-20 py-1" onChange={(n) => setSeq(Math.max(1, Math.round(n)))} /></label>
        </div>
      </Card>
      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        CSV: UTF-8 s BOM-om, stupci odvojeni točkom-zarezom (naziv usluge, aktualna cijena, posebni oblik prodaje, bazna cijena). Naziv datoteke slaže se iz OIB-a, vrste objekta, adrese i oznake prodajnog mjesta (Postavke). Prije javne objave provjerite strukturu prema Pravilniku o načinu objave cjenika (NN 132/2026).
      </p>

      <PrintSheet open={matrix} onClose={() => setMatrix(false)} title="Matrica alergena za goste">
        <div className="text-ink">
          <div className="border-b-2 border-ink pb-2"><div className="text-xs uppercase tracking-widest text-slate-500">Informacije o alergenima · Uredba (EU) 1169/2011</div><div className="text-xl font-bold">{state.settings.businessName || "Jelovnik"}</div></div>
          <table className="mt-3 w-full border-collapse text-[11px]">
            <thead><tr><th className="border border-slate-300 p-1.5 text-left">Jelo</th>{ALLERGENS.map((a) => <th key={a.id} className="border border-slate-300 p-1 text-center font-semibold" title={a.label}><div>{ALLERGEN_NO[a.id]}</div><div className="font-normal text-slate-500">{a.short}</div></th>)}</tr></thead>
            <tbody>
              {dishes.map((d) => { const al = inheritedAllergens(d, state.ingredients); return <tr key={d.id}><td className="border border-slate-300 p-1.5 font-medium">{d.name}</td>{ALLERGENS.map((a) => <td key={a.id} className="border border-slate-300 p-1 text-center">{al.includes(a.id) ? "●" : ""}</td>)}</tr>; })}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-slate-500">Za dodatne informacije o alergenima obratite se osoblju.</p>
        </div>
      </PrintSheet>

      {preview && (
        <Modal open wide onClose={() => setPreview(null)} title="Zakonski cjenik je spreman" footer={<><button className="btn-ghost" onClick={() => { downloadText(preview.xmlName, preview.xml, "application/xml;charset=utf-8"); toast("XML cjenik preuzet."); }}><FileCode2 size={16} /> Preuzmi XML</button><button className="btn-primary" onClick={() => { downloadText(preview.csvName, "\uFEFF" + preview.csv, "text/csv;charset=utf-8"); toast("CSV cjenik preuzet."); }}><FileSpreadsheet size={16} /> Preuzmi CSV</button></>}>
          <div className="mb-4 flex items-start gap-3 rounded-lg border border-line bg-paper px-4 py-3 text-sm text-ink [border-left:2px_solid_#246A47]"><Check size={18} className="mt-0.5 shrink-0" /><div>Datoteke za objavu na webu. Naziv: <span className="break-all font-mono text-xs">{preview.csvName}</span></div></div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div><div className="label">CSV (UTF-8, ;)</div><pre className="max-h-72 overflow-auto rounded-xl bg-ink p-3 text-[11px] leading-relaxed text-emerald-200">{preview.csv}</pre></div>
            <div><div className="label">XML</div><pre className="max-h-72 overflow-auto rounded-xl bg-ink p-3 text-[11px] leading-relaxed text-sky-200">{preview.xml}</pre></div>
          </div>
        </Modal>
      )}
    </>
  );
}
