import { Plus, Printer, Thermometer, ThermometerSnowflake, Trash2, Truck } from "lucide-react";
import { useState } from "react";
import { useStore } from "../store";
import type { TempDevice } from "../lib/types";
import { deliveryOk, haccpStatus, logStatus, missingToday } from "../lib/haccp";
import { hrDate, localTodayIso, nowTime, uid } from "../lib/format";
import { Card, Field, Modal, NumInput, PageHeader, PrintSheet, SectionTitle, StatusPill } from "../components/ui";

const fmtT = (t: number) => `${t.toLocaleString("hr-HR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C`;

function DevicesModal({ onClose }: { onClose: () => void }) {
  const { state, update } = useStore();
  const [d, setD] = useState<TempDevice>({ id: "", name: "", min: 0, max: 4 });
  return (
    <Modal open onClose={onClose} title="Rashladni uređaji">
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-100">
        {state.devices.map((x) => (
          <div key={x.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
            <span className="font-medium text-ink">{x.name}</span>
            <span className="flex items-center gap-2 text-slate-500">{fmtT(x.min)} – {fmtT(x.max)}
              <button className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Obriši ${x.name}`} onClick={() => update((s) => ({ ...s, devices: s.devices.filter((y) => y.id !== x.id) }))}><Trash2 size={14} /></button>
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-6 items-end gap-2">
        <Field label="Naziv" className="col-span-6 sm:col-span-3"><input className="input" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="npr. Hladnjak deserti" /></Field>
        <Field label="Min °C" className="col-span-3 sm:col-span-1"><NumInput value={d.min} step="0.5" onChange={(n) => setD({ ...d, min: n })} /></Field>
        <Field label="Max °C" className="col-span-3 sm:col-span-1"><NumInput value={d.max} step="0.5" onChange={(n) => setD({ ...d, max: n })} /></Field>
        <button className="btn-primary col-span-6 sm:col-span-1" disabled={!d.name.trim() || d.min > d.max} onClick={() => { update((s) => ({ ...s, devices: [...s.devices, { ...d, id: uid(), name: d.name.trim() }] })); setD({ id: "", name: "", min: 0, max: 4 }); }}><Plus size={16} /></button>
      </div>
    </Modal>
  );
}

function DailySheet({ date }: { date: string }) {
  const { state } = useStore();
  const logs = state.tempLogs.filter((l) => l.date === date).sort((a, b) => a.time.localeCompare(b.time));
  const dels = state.deliveries.filter((x) => x.date === date);
  const dev = new Map(state.devices.map((d) => [d.id, d]));
  return (
    <div className="text-ink">
      <div className="flex items-start justify-between border-b-2 border-ink pb-3">
        <div><div className="text-xs uppercase tracking-widest text-slate-500">HACCP dnevna evidencija</div><div className="text-2xl font-bold">{state.settings.businessName || "Objekt"}</div><div className="text-sm text-slate-500">{state.settings.address}</div></div>
        <div className="text-right text-lg font-semibold">{hrDate(date)}</div>
      </div>
      <div className="mt-4 text-xs font-semibold uppercase text-slate-500">Temperature rashladnih uređaja</div>
      <table className="mt-1 w-full text-sm">
        <thead><tr className="border-b border-slate-300 text-left text-xs text-slate-500"><th className="py-1.5">Vrijeme</th><th>Uređaj</th><th>Raspon</th><th className="text-right">Izmjereno</th><th>Status</th><th>Napomena</th></tr></thead>
        <tbody>
          {logs.map((l) => { const d = dev.get(l.deviceId); return <tr key={l.id} className="border-b border-slate-100"><td className="py-1.5">{l.time}</td><td>{d?.name}</td><td>{d ? `${d.min} do ${d.max} °C` : ""}</td><td className="text-right">{fmtT(l.temp)}</td><td>{logStatus(l, state.devices) === "ok" ? "OK" : "Upozorenje"}</td><td>{l.note}</td></tr>; })}
          {!logs.length && <tr><td colSpan={6} className="py-3 text-slate-400">Nema mjerenja.</td></tr>}
        </tbody>
      </table>
      <div className="mt-5 text-xs font-semibold uppercase text-slate-500">Prijem robe</div>
      <table className="mt-1 w-full text-sm">
        <thead><tr className="border-b border-slate-300 text-left text-xs text-slate-500"><th className="py-1.5">Dobavljač</th><th>Proizvod</th><th className="text-right">Temp.</th><th>Ambalaža</th><th>Prihvaćeno</th><th>Napomena</th></tr></thead>
        <tbody>
          {dels.map((x) => <tr key={x.id} className="border-b border-slate-100"><td className="py-1.5">{x.supplier}</td><td>{x.product}</td><td className="text-right">{fmtT(x.temp)}</td><td>{x.packagingOk ? "ispravna" : "oštećena"}</td><td>{x.accepted ? "da" : "ne"}</td><td>{x.note}</td></tr>)}
          {!dels.length && <tr><td colSpan={6} className="py-3 text-slate-400">Nema prijema.</td></tr>}
        </tbody>
      </table>
      <div className="mt-10 grid grid-cols-2 gap-10 text-sm"><div className="border-t border-slate-400 pt-1 text-slate-500">Mjerio / zaprimio</div><div className="border-t border-slate-400 pt-1 text-slate-500">Odgovorna osoba</div></div>
    </div>
  );
}

export default function Haccp() {
  const { state, update, toast } = useStore();
  const [date, setDate] = useState(localTodayIso());
  const [devOpen, setDevOpen] = useState(false);
  const [print, setPrint] = useState(false);
  const [t, setT] = useState({ deviceId: state.devices[0]?.id ?? "", temp: 3, time: nowTime(), note: "" });
  const [dl, setDl] = useState({ supplier: "", product: "", temp: 3, maxTemp: 4, packagingOk: true, note: "", accepted: true, touched: false });
  const deviceId = state.devices.some((d) => d.id === t.deviceId) ? t.deviceId : state.devices[0]?.id ?? "";
  const device = state.devices.find((d) => d.id === deviceId);
  const liveStatus = device ? haccpStatus(t.temp, device.min, device.max) : "ok";
  const logs = state.tempLogs.filter((l) => l.date === date).sort((a, b) => b.time.localeCompare(a.time));
  const dels = state.deliveries.filter((x) => x.date === date);
  const missing = missingToday(state.devices, state.tempLogs, date);
  const suggested = deliveryOk(dl);
  const accepted = dl.touched ? dl.accepted : suggested;

  const addLog = () => {
    if (!device) return;
    update((s) => ({ ...s, tempLogs: [...s.tempLogs, { id: uid(), date, time: t.time, deviceId, temp: t.temp, note: t.note }] }));
    toast(liveStatus === "ok" ? "Mjerenje upisano." : "Mjerenje upisano s upozorenjem. Upišite korektivnu radnju u napomenu.");
    setT({ ...t, note: "" });
  };
  const addDelivery = () => {
    if (!dl.supplier.trim() || !dl.product.trim()) return;
    update((s) => ({ ...s, deliveries: [...s.deliveries, { id: uid(), date, supplier: dl.supplier.trim(), product: dl.product.trim(), temp: dl.temp, maxTemp: dl.maxTemp, packagingOk: dl.packagingOk, accepted, note: dl.note }] }));
    toast(accepted ? "Prijem robe upisan." : "Roba odbijena i evidentirana.");
    setDl({ ...dl, product: "", note: "", touched: false });
  };

  return (
    <>
      <PageHeader
        title="HACCP evidencije"
        subtitle="Temperature rashladnih uređaja i kontrola prijema robe. Dnevni list za ispis ili PDF."
        actions={<>
          <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Datum evidencije" />
          <button className="btn-ghost" onClick={() => setDevOpen(true)}><ThermometerSnowflake size={16} /> Uređaji</button>
          <button className="btn-primary" onClick={() => setPrint(true)}><Printer size={16} /> Dnevni list</button>
        </>}
      />
      {missing.length > 0 && date === localTodayIso() && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Danas još nije izmjereno: <b>{missing.map((d) => d.name).join(", ")}</b>.</div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<Thermometer size={18} />} title="Temperatura rashladnih uređaja" />
          <div className="space-y-3 p-5">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Uređaj" className="col-span-2"><select className="input" value={deviceId} onChange={(e) => setT({ ...t, deviceId: e.target.value })}>{state.devices.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.min} do {d.max} °C)</option>)}</select></Field>
              <Field label="Temperatura °C"><NumInput value={t.temp} step="0.1" onChange={(n) => setT({ ...t, temp: n })} /></Field>
              <Field label="Vrijeme"><input type="time" className="input" value={t.time} onChange={(e) => setT({ ...t, time: e.target.value })} /></Field>
              <Field label="Napomena / korektivna radnja" className="col-span-2"><input className="input" value={t.note} onChange={(e) => setT({ ...t, note: e.target.value })} /></Field>
            </div>
            <div className="flex items-center justify-between gap-3">
              <StatusPill ok={liveStatus === "ok"} />
              <button className="btn-primary" disabled={!device} onClick={addLog}><Plus size={16} /> Upiši mjerenje</button>
            </div>
          </div>
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {logs.map((l) => {
              const d = state.devices.find((x) => x.id === l.deviceId);
              const ok = logStatus(l, state.devices) === "ok";
              return (
                <div key={l.id} className={`flex items-center justify-between gap-3 px-5 py-3 ${ok ? "" : "bg-rose-50/40"}`}>
                  <div className="min-w-0"><div className="text-sm font-medium text-ink">{d?.name ?? "Obrisan uređaj"} · <span className="tabular-nums">{fmtT(l.temp)}</span></div><div className="truncate text-xs text-slate-400">{l.time}{d ? ` · raspon ${d.min} do ${d.max} °C` : ""}{l.note ? " · " + l.note : ""}</div></div>
                  <div className="flex items-center gap-1"><StatusPill ok={ok} /><button className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Obriši mjerenje" onClick={() => update((s) => ({ ...s, tempLogs: s.tempLogs.filter((x) => x.id !== l.id) }))}><Trash2 size={14} /></button></div>
                </div>
              );
            })}
            {!logs.length && <div className="px-5 py-6 text-center text-sm text-slate-500">Nema mjerenja za {hrDate(date)}.</div>}
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Truck size={18} />} title="Kontrola prijema robe" />
          <div className="space-y-3 p-5">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Dobavljač"><input className="input" list="dobavljaci" value={dl.supplier} onChange={(e) => setDl({ ...dl, supplier: e.target.value })} /></Field>
              <datalist id="dobavljaci">{[...new Set(state.ingredients.map((i) => i.supplier).filter(Boolean))].map((s) => <option key={s} value={s} />)}</datalist>
              <Field label="Proizvod"><input className="input" value={dl.product} onChange={(e) => setDl({ ...dl, product: e.target.value })} /></Field>
              <Field label="Izmjereno °C"><NumInput value={dl.temp} step="0.1" onChange={(n) => setDl({ ...dl, temp: n, touched: false })} /></Field>
              <Field label="Najviše dopušteno °C"><NumInput value={dl.maxTemp} step="0.5" onChange={(n) => setDl({ ...dl, maxTemp: n, touched: false })} /></Field>
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><input type="checkbox" className="accent-[#0B3B3C]" checked={dl.packagingOk} onChange={(e) => setDl({ ...dl, packagingOk: e.target.checked, touched: false })} /> Ambalaža ispravna</label>
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><input type="checkbox" className="accent-[#0B3B3C]" checked={accepted} onChange={(e) => setDl({ ...dl, accepted: e.target.checked, touched: true })} /> Roba prihvaćena</label>
              <Field label="Napomena" className="col-span-2"><input className="input" value={dl.note} onChange={(e) => setDl({ ...dl, note: e.target.value })} /></Field>
            </div>
            <div className="flex items-center justify-between gap-3">
              <StatusPill ok={suggested} okText="Preporuka: prihvatiti" badText="Preporuka: odbiti" />
              <button className="btn-primary" disabled={!dl.supplier.trim() || !dl.product.trim()} onClick={addDelivery}><Plus size={16} /> Upiši prijem</button>
            </div>
          </div>
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {dels.map((x) => (
              <div key={x.id} className={`flex items-center justify-between gap-3 px-5 py-3 ${x.accepted ? "" : "bg-rose-50/40"}`}>
                <div className="min-w-0"><div className="truncate text-sm font-medium text-ink">{x.product} · <span className="tabular-nums">{fmtT(x.temp)}</span></div><div className="truncate text-xs text-slate-400">{x.supplier}{x.note ? " · " + x.note : ""}</div></div>
                <div className="flex items-center gap-1"><StatusPill ok={x.accepted} okText="Prihvaćeno" badText="Odbijeno" /><button className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Obriši prijem" onClick={() => update((s) => ({ ...s, deliveries: s.deliveries.filter((y) => y.id !== x.id) }))}><Trash2 size={14} /></button></div>
              </div>
            ))}
            {!dels.length && <div className="px-5 py-6 text-center text-sm text-slate-500">Nema prijema za {hrDate(date)}.</div>}
          </div>
        </Card>
      </div>
      {devOpen && <DevicesModal onClose={() => setDevOpen(false)} />}
      <PrintSheet open={print} onClose={() => setPrint(false)} title={`HACCP dnevni list · ${hrDate(date)}`}><DailySheet date={date} /></PrintSheet>
    </>
  );
}
