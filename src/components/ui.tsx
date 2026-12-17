import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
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
