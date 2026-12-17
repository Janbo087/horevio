import { Minus, Plus, Printer, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useStore } from "../store";
import type { AllergenId } from "../lib/types";
import { ALLERGEN_LABEL, ALLERGEN_NO } from "../lib/constants";
import { fcStatus } from "../lib/calc";
import { pct } from "../lib/format";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="animate-rise">
        <h1 className="display text-[34px] leading-[1.05] md:text-[42px]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-stoneink">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

/** Naslov sekcije: serif, bez ikone u obojenom kvadratu. Ikona se prima radi kompatibilnosti, ali se ne prikazuje. */
export function SectionTitle({ title, right }: { icon?: ReactNode; title: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
      <h2 className="font-serif text-[20px] leading-tight tracking-[-0.015em] text-ink">{title}</h2>
      {right && <div className="text-xs text-muted">{right}</div>}
    </div>
  );
}

const fcText = { ok: "text-positive", warn: "text-ochre", bad: "text-terra" };
const fcDot = { ok: "bg-positive", warn: "bg-ochre", bad: "bg-terra" };
export function FcBadge({ value }: { value: number }) {
  const s = fcStatus(value);
  return (
    <span className={`num inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold ${fcText[s]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${fcDot[s]}`} />
      {pct(value)}
    </span>
  );
}
export const fcBarColor = (v: number) => ({ ok: "bg-bar-ok", warn: "bg-bar-warn", bad: "bg-bar-bad" })[fcStatus(v)];

export function AllergenBadges({ ids, compact = false }: { ids: AllergenId[]; compact?: boolean }) {
  if (!ids.length) return <span className="text-xs text-muted">–</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {ids.map((a) => (
        <span key={a} title={ALLERGEN_LABEL[a]} className="inline-flex items-center gap-1 rounded-[4px] border border-line px-1.5 py-[1px] text-[11px] text-stoneink">
          <span className="num font-mono text-[10.5px] text-ink">{ALLERGEN_NO[a]}</span>
          {!compact && ALLERGEN_LABEL[a]}
        </span>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center md:p-6" onClick={onClose}>
      <div
        className={`flex max-h-[92vh] w-full animate-rise flex-col rounded-t-xl border border-line bg-paper shadow-2xl md:rounded-xl ${wide ? "md:max-w-4xl" : "md:max-w-xl"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-serif text-[22px] leading-tight tracking-[-0.015em] text-ink">{title}</h2>
          <button className="rounded-md p-1.5 text-muted hover:bg-sand hover:text-ink" onClick={onClose} aria-label="Zatvori">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line bg-tint px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

export function Empty({ title, text, action }: { icon?: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 h-px w-10 bg-line" />
      <div className="font-serif text-[22px] leading-tight text-ink">{title}</div>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-stoneink">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Vodoravna traka pokazatelja, odvojena okomitim linijama od 1 px. */
export function KpiStrip({ children, cols = 5 }: { children: ReactNode; cols?: 2 | 3 | 4 | 5 }) {
  const c = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-5" }[cols];
  return <div className={`mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line ${c}`}>{children}</div>;
}

export function Kpi({ label, value, hint, tone = "default" }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: "default" | "ok" | "warn" | "bad" }) {
  const toneCls = { default: "text-ink", ok: "text-positive", warn: "text-ochre", bad: "text-terra" }[tone];
  return (
    <div className="bg-paper px-5 py-5 last:odd:col-span-2 md:last:odd:col-span-1">
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</div>
      <div className={`num mt-2 font-serif text-[30px] leading-none tracking-[-0.02em] ${toneCls}`}>{value}</div>
      {hint && <div className="mt-2 text-xs text-stoneink">{hint}</div>}
    </div>
  );
}

export function NumInput({ value, onChange, step = "0.01", min, className = "", ...rest }: { value: number; onChange: (n: number) => void; step?: string; min?: number; className?: string; "aria-label"?: string; placeholder?: string }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      step={step}
      min={min}
      className={`input num ${className}`}
      value={Number.isFinite(value) ? value : ""}
      onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      {...rest}
    />
  );
}

/** Kartice s tankom crtom ispod aktivne stavke. */
export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; icon?: ReactNode; badge?: ReactNode }[] }) {
  return (
    <div className="no-scrollbar mb-7 flex gap-6 overflow-x-auto border-b border-line" role="tablist">
      {items.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b py-2.5 text-sm font-semibold transition-colors ${value === t.id ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
        >
          {t.label}
          {t.badge}
        </button>
      ))}
    </div>
  );
}

/** Segmentirani prekidač s linijom (mjesečno/godišnje, prodajna mjesta…). */
export function Segmented<T extends string>({ value, onChange, items, size = "md" }: { value: T; onChange: (v: T) => void; items: { id: T; label: ReactNode }[]; size?: "sm" | "md" }) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-paper p-0.5">
      {items.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)} aria-pressed={value === t.id} className={`whitespace-nowrap rounded-md font-semibold transition-colors ${size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm"} ${value === t.id ? "bg-ink text-white" : "text-stoneink hover:text-ink"}`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Sparkline({ values, width = 84, height = 26, className = "" }: { values: number[]; width?: number; height?: number; className?: string }) {
  if (values.length < 2) return <span className="text-xs text-muted">–</span>;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (width - 4) + 2, height - 3 - ((v - min) / span) * (height - 6)]);
  const up = values[values.length - 1] > values[values.length - 2];
  const down = values[values.length - 1] < values[values.length - 2];
  const color = up ? "rgb(var(--c-terra))" : down ? "rgb(var(--c-positive))" : "rgb(var(--c-muted))";
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={2.2} fill={color} />
    </svg>
  );
}

export function PriceChart({ points, unit }: { points: { date: string; price: number }[]; unit: string }) {
  if (points.length < 2) return <div className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-stoneink">Povijest cijena nastaje s prvim eRačunom ili izmjenom cijene.</div>;
  const W = 520, H = 180, P = 28;
  const vals = points.map((p) => p.price);
  const min = Math.min(...vals) * 0.97, max = Math.max(...vals) * 1.03;
  const x = (i: number) => P + (i / (points.length - 1)) * (W - P * 2);
  const y = (v: number) => H - P - ((v - min) / (max - min || 1)) * (H - P * 2);
  const d = points.map((p, i) => (i ? "L" : "M") + x(i) + " " + y(p.price)).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Povijest cijena">
      {[0, 0.5, 1].map((t) => <line key={t} x1={P} x2={W - P} y1={P + t * (H - P * 2)} y2={P + t * (H - P * 2)} stroke="rgb(var(--c-line))" />)}
      <path d={d} fill="none" stroke="rgb(var(--c-forest))" strokeWidth={1.5} strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.price)} r={3} fill="rgb(var(--c-white))" stroke="rgb(var(--c-forest))" strokeWidth={1.5} />
          <text x={x(i)} y={y(p.price) - 10} textAnchor="middle" fontSize="11" fill="rgb(var(--c-ink))" fontWeight="600" style={{ fontVariantNumeric: "tabular-nums" }}>{p.price.toFixed(2).replace(".", ",")}</text>
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="rgb(var(--c-muted))">{p.date.slice(8, 10)}.{p.date.slice(5, 7)}.</text>
        </g>
      ))}
      <text x={P} y={14} fontSize="10" fill="rgb(var(--c-muted))">€ / {unit}</text>
    </svg>
  );
}

/** Pregled za ispis: sadržaj se prikazuje u modalu i ispisuje bez ostatka aplikacije. */
export function PrintSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  useEffect(() => setRoot(document.getElementById("print-root")), []);
  if (!open) return null;
  return (
    <>
      <Modal open wide onClose={onClose} title={title} footer={<><button className="btn-ghost" onClick={onClose}>Zatvori</button><button className="btn-primary" onClick={() => window.print()}><Printer size={16} strokeWidth={1.6} /> Ispiši / spremi PDF</button></>}>
        <div className="print-doc rounded-lg border border-line bg-paper p-6">{children}</div>
      </Modal>
      {root && createPortal(<div className="print-doc">{children}</div>, root)}
    </>
  );
}

export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-t border-line">
      {items.map((it, i) => (
        <div key={i} className="border-b border-line">
          <button className="flex w-full items-center justify-between gap-6 py-5 text-left text-[17px] font-medium text-ink" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
            <span className="font-serif text-[20px] leading-snug tracking-[-0.01em]">{it.q}</span>
            {open === i ? <Minus size={18} strokeWidth={1.25} className="shrink-0 text-ink" /> : <Plus size={18} strokeWidth={1.25} className="shrink-0 text-muted" />}
          </button>
          {open === i && <div className="max-w-2xl pb-6 text-[15px] leading-relaxed text-stoneink">{it.a}</div>}
        </div>
      ))}
    </div>
  );
}

export function StatusPill({ ok, okText = "OK", badText = "Upozorenje" }: { ok: boolean; okText?: string; badText?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${ok ? "text-positive" : "text-terra"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-positive" : "bg-terra"}`} />
      {ok ? okText : badText}
    </span>
  );
}

export function OutletSelect({ value, onChange, includeAll = false, className = "" }: { value: string; onChange: (v: string) => void; includeAll?: boolean; className?: string }) {
  return <OutletSelectInner value={value} onChange={onChange} includeAll={includeAll} className={className} />;
}
function OutletSelectInner({ value, onChange, includeAll, className }: { value: string; onChange: (v: string) => void; includeAll: boolean; className: string }) {
  const { outlets } = useStore();
  return (
    <select className={`input ${className}`} value={value} onChange={(e) => onChange(e.target.value)}>
      {includeAll && <option value="all">Sva prodajna mjesta</option>}
      {outlets.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
    </select>
  );
}
