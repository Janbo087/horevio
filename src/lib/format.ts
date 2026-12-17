const eurFmt = new Intl.NumberFormat("hr-HR", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const numFmt = new Intl.NumberFormat("hr-HR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qtyFmt = new Intl.NumberFormat("hr-HR", { maximumFractionDigits: 3 });
export const eur = (n: number) => eurFmt.format(Number.isFinite(n) ? n : 0);
export const num2 = (n: number) => numFmt.format(Number.isFinite(n) ? n : 0);
export const qty = (n: number) => qtyFmt.format(Number.isFinite(n) ? n : 0);
export const pct = (n: number, digits = 1) => `${(Number.isFinite(n) ? n : 0).toLocaleString("hr-HR", { minimumFractionDigits: digits, maximumFractionDigits: digits })} %`;
export const signedPct = (n: number) => (n > 0 ? "+" : "") + pct(n);
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const todayIso = () => new Date().toISOString().slice(0, 10);
export const hrDate = (iso?: string) => {
  if (!iso) return "–";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return y && m && d ? `${Number(d)}. ${Number(m)}. ${y}.` : iso;
};
/** Pretvara unos "12,5" ili "12.5" u broj. */
export const parseNum = (s: string) => {
  const n = parseFloat(String(s).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
export const daysAgoIso = (n: number, from = new Date()) => {
  const d = new Date(from);
  d.setDate(d.getDate() - n);
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const localTodayIso = () => daysAgoIso(0);
export const nowTime = () => new Date().toTimeString().slice(0, 5);
