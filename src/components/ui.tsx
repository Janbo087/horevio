import { ChevronDown, Printer, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useStore } from "../store";
import type { AllergenId } from "../lib/types";
import { ALLERGEN_LABEL, ALLERGEN_NO } from "../lib/constants";
import { fcStatus } from "../lib/calc";
import { pct } from "../lib/format";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function SectionTitle({ icon, title, right }: { icon?: ReactNode; title: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <div className="flex items-center gap-2.5 text-[15px] font-semibold text-ink">
        {icon && <span className="text-teal-deep">{icon}</span>}
        {title}
      </div>
      {right}
    </div>
  );
}

const fcStyles = {
  ok: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  warn: "bg-amber-50 text-amber-700 ring-amber-600/20",
  bad: "bg-rose-50 text-rose-700 ring-rose-600/20",
};
export function FcBadge({ value }: { value: number }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset ${fcStyles[fcStatus(value)]}`}>
      {pct(value)}
    </span>
  );
}
export const fcBarColor = (v: number) => ({ ok: "bg-emerald-500", warn: "bg-amber-500", bad: "bg-rose-500" })[fcStatus(v)];

export function AllergenBadges({ ids, compact = false }: { ids: AllergenId[]; compact?: boolean }) {
  if (!ids.length) return <span className="text-xs text-slate-400">–</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {ids.map((a) => (
        <span key={a} title={ALLERGEN_LABEL[a]} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
          <span className="font-semibold text-teal-deep">{ALLERGEN_NO[a]}</span>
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm md:items-center md:p-6" onClick={onClose}>
      <div
        className={`flex max-h-[92vh] w-full flex-col rounded-t-3xl bg-white shadow-2xl md:rounded-3xl ${wide ? "md:max-w-4xl" : "md:max-w-xl"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <button className="rounded-full p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="Zatvori">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">{footer}</div>}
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

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-soft text-teal-deep">{icon}</div>
      <div className="font-semibold text-ink">{title}</div>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Kpi({ label, value, hint, icon, tone = "default" }: { label: string; value: ReactNode; hint?: string; icon: ReactNode; tone?: "default" | "ok" | "warn" | "bad" }) {
  const toneCls = { default: "bg-teal-soft text-teal-deep", ok: "bg-emerald-50 text-emerald-700", warn: "bg-amber-50 text-amber-700", bad: "bg-rose-50 text-rose-700" }[tone];
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${toneCls}`}>{icon}</div>
      </div>
      <div className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-ink">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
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
      className={`input tabular-nums ${className}`}
      value={Number.isFinite(value) ? value : ""}
      onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      {...rest}
    />
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; icon?: ReactNode; badge?: ReactNode }[] }) {
  return (
    <div className="no-scrollbar -mx-1 mb-6 flex gap-1 overflow-x-auto px-1">
      <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
        {items.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition ${value === t.id ? "bg-teal-deep text-white shadow" : "text-slate-600 hover:bg-slate-50"}`}
          >
            {t.icon}
            {t.label}
            {t.badge}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Sparkline({ values, width = 84, height = 26, className = "" }: { values: number[]; width?: number; height?: number; className?: string }) {
  if (values.length < 2) return <span className="text-xs text-slate-300">–</span>;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (width - 4) + 2, height - 3 - ((v - min) / span) * (height - 6)]);
  const up = values[values.length - 1] > values[values.length - 2];
  const down = values[values.length - 1] < values[values.length - 2];
  const color = up ? "#e11d48" : down ? "#059669" : "#64748b";
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={2.6} fill={color} />
    </svg>
  );
}

export function PriceChart({ points, unit }: { points: { date: string; price: number }[]; unit: string }) {
  if (points.length < 2) return <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">Povijest cijena nastaje s prvim eRačunom ili izmjenom cijene.</div>;
  const W = 520, H = 180, P = 28;
  const vals = points.map((p) => p.price);
  const min = Math.min(...vals) * 0.97, max = Math.max(...vals) * 1.03;
  const x = (i: number) => P + (i / (points.length - 1)) * (W - P * 2);
  const y = (v: number) => H - P - ((v - min) / (max - min || 1)) * (H - P * 2);
  const d = points.map((p, i) => (i ? "L" : "M") + x(i) + " " + y(p.price)).join(" ");
  const area = d + ` L ${x(points.length - 1)} ${H - P} L ${x(0)} ${H - P} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Povijest cijena">
      <defs>
        <linearGradient id="pc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0B3B3C" stopOpacity="0.18" /><stop offset="1" stopColor="#0B3B3C" stopOpacity="0" /></linearGradient>
      </defs>
      {[0, 0.5, 1].map((t) => <line key={t} x1={P} x2={W - P} y1={P + t * (H - P * 2)} y2={P + t * (H - P * 2)} stroke="#e2e8f0" strokeDasharray="3 4" />)}
      <path d={area} fill="url(#pc)" />
      <path d={d} fill="none" stroke="#0B3B3C" strokeWidth={2.5} strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.price)} r={4} fill="#fff" stroke="#0B3B3C" strokeWidth={2} />
          <text x={x(i)} y={y(p.price) - 10} textAnchor="middle" fontSize="11" fill="#0F172A" fontWeight="600">{p.price.toFixed(2).replace(".", ",")}</text>
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#94a3b8">{p.date.slice(8, 10)}.{p.date.slice(5, 7)}.</text>
        </g>
      ))}
      <text x={P} y={14} fontSize="10" fill="#94a3b8">€ / {unit}</text>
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
      <Modal open wide onClose={onClose} title={title} footer={<><button className="btn-ghost" onClick={onClose}>Zatvori</button><button className="btn-primary" onClick={() => window.print()}><Printer size={16} /> Ispiši / spremi PDF</button></>}>
        <div className="print-doc rounded-xl border border-slate-200 bg-white p-6">{children}</div>
      </Modal>
      {root && createPortal(<div className="print-doc">{children}</div>, root)}
    </>
  );
}

export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {items.map((it, i) => (
        <div key={i}>
          <button className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-ink hover:bg-slate-50" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
            {it.q}
            <ChevronDown size={18} className={`shrink-0 text-slate-400 transition ${open === i ? "rotate-180" : ""}`} />
          </button>
          {open === i && <div className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{it.a}</div>}
        </div>
      ))}
    </div>
  );
}

export function StatusPill({ ok, okText = "OK", badText = "Upozorenje" }: { ok: boolean; okText?: string; badText?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${ok ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20" : "bg-rose-50 text-rose-700 ring-rose-600/20"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-emerald-500" : "bg-rose-500"}`} />
      {ok ? okText : badText}
    </span>
  );
}

export function OutletSelect({ value, onChange, includeAll = false, className = "" }: { value: string; onChange: (v: string) => void; includeAll?: boolean; className?: string }) {
  // Opcije dolaze iz postavki objekta; komponenta se koristi unutar StoreProvidera.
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
