import { BookOpen, Boxes, ChefHat, Hotel, LayoutDashboard, MoreHorizontal, Receipt, Settings as SettingsIcon, ThermometerSnowflake, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { navigate, usePath } from "./router";
import { useStore } from "./store";
import type { Outlet } from "./lib/types";
import { Logo } from "./components/Logo";
import { DemoBar, WorkspaceSwitch } from "./components/DemoBar";
import Landing from "./pages/Landing";
import Legal from "./pages/Legal";
import Dashboard from "./pages/Dashboard";
import Namirnice from "./pages/Namirnice";
import Normativi from "./pages/Normativi";
import Skladiste from "./pages/Skladiste";
import HotelPage from "./pages/Hotel";
import Haccp from "./pages/Haccp";
import Jelovnik from "./pages/Jelovnik";
import Postavke from "./pages/Postavke";

interface NavItem { path: string; label: string; short: string; icon: ReactNode; el: () => JSX.Element }
const NAV: NavItem[] = [
  { path: "/app", label: "Pregled", short: "Pregled", icon: <LayoutDashboard size={20} />, el: Dashboard },
  { path: "/app/namirnice", label: "eRačun i namirnice", short: "Namirnice", icon: <Receipt size={20} />, el: Namirnice },
  { path: "/app/normativi", label: "Normativi i food cost", short: "Normativi", icon: <ChefHat size={20} />, el: Normativi },
  { path: "/app/skladiste", label: "Skladište i inventura", short: "Skladište", icon: <Boxes size={20} />, el: Skladiste },
  { path: "/app/hotel", label: "Doručak, banketi, otpad", short: "Hotel", icon: <Hotel size={20} />, el: HotelPage },
  { path: "/app/haccp", label: "HACCP evidencije", short: "HACCP", icon: <ThermometerSnowflake size={20} />, el: Haccp },
  { path: "/app/jelovnik", label: "Jelovnik i cjenik", short: "Jelovnik", icon: <BookOpen size={20} />, el: Jelovnik },
  { path: "/app/postavke", label: "Postavke i pretplata", short: "Postavke", icon: <SettingsIcon size={20} />, el: Postavke },
];
const MOBILE_MAIN = NAV.slice(0, 4);

function OutletSwitcher() {
  const { outlet, setOutlet, outlets } = useStore();
  const opts: { id: Outlet | "all"; label: string }[] = [{ id: "all", label: "Svi objekti" }, ...outlets];
  if (outlets.length < 2) return null;
  return (
    <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Prodajno mjesto">
      {opts.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={outlet === o.id}
          onClick={() => setOutlet(o.id)}
          className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${outlet === o.id ? "bg-teal-deep text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Toast() {
  const { toastMsg } = useStore();
  if (!toastMsg) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 md:bottom-8">
      <div className="max-w-md rounded-xl bg-ink px-4 py-2.5 text-center text-sm font-medium text-white shadow-2xl">{toastMsg}</div>
    </div>
  );
}

function MoreSheet({ onClose, current }: { onClose: () => void; current: string }) {
  return (
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm md:hidden" onClick={onClose}>
      <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-5 pb-[calc(env(safe-area-inset-bottom)+20px)]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <span className="font-semibold text-ink">Svi moduli</span>
          <button className="rounded-full p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="Zatvori"><X size={18} /></button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {NAV.map((n) => (
            <button key={n.path} onClick={() => { navigate(n.path); onClose(); }} className={`flex items-center gap-3 rounded-2xl border px-3 py-3 text-left text-sm font-medium ${n.path === current ? "border-teal-deep bg-teal-soft text-teal-deep" : "border-slate-200 text-slate-700"}`}>
              {n.icon}
              {n.short}
            </button>
          ))}
        </div>
        <button onClick={() => { navigate("/"); onClose(); }} className="mt-4 w-full rounded-2xl bg-slate-50 py-3 text-sm font-medium text-slate-600">O Horeviju i cijene</button>
      </div>
    </div>
  );
}

function AppShell({ path }: { path: string }) {
  const { state, isDemo } = useStore();
  const [more, setMore] = useState(false);
  const current = NAV.find((n) => n.path === path) ?? NAV[0];
  const Page = current.el;

  return (
    <div className="min-h-screen">
      <DemoBar />
      <aside className={`fixed bottom-0 left-0 z-30 hidden w-64 flex-col bg-teal-deep px-4 py-6 text-white md:flex ${isDemo ? "top-0 md:top-[var(--demo-h,0px)]" : "top-0"}`}>
        <button className="px-2 text-left" onClick={() => navigate("/")}>
          <Logo light />
          <div className="mt-1 truncate pl-[42px] text-xs text-white/50">{state.settings.businessName || "Moj objekt"}</div>
        </button>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map((n) => {
            const active = n.path === current.path;
            return (
              <button key={n.path} onClick={() => navigate(n.path)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${active ? "bg-white text-teal-deep shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
                {n.icon}
                {n.label}
              </button>
            );
          })}
        </nav>
        {!isDemo && (
          <div className="rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-white/50">Isprobaj simulaciju</div>
            <WorkspaceSwitch stacked />
          </div>
        )}
      </aside>

      <div className="md:pl-64">
        <header className={`sticky z-20 border-b border-slate-200/70 bg-alabaster/85 backdrop-blur-md ${isDemo ? "top-[var(--demo-h,0px)]" : "top-0"}`}>
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-8">
            <div className="flex items-center justify-between md:hidden">
              <Logo />
              <span className="text-xs font-medium text-slate-500">{current.short}</span>
            </div>
            <div className="hidden text-sm font-medium text-slate-500 md:block">{current.label}</div>
            <OutletSwitcher />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:px-8 md:pb-16 md:pt-8">
          <Page />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_MAIN.map((n) => {
            const active = n.path === current.path;
            return (
              <button key={n.path} onClick={() => navigate(n.path)} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${active ? "text-teal-deep" : "text-slate-400"}`}>
                <span className={`rounded-full px-4 py-1 transition ${active ? "bg-teal-soft" : ""}`}>{n.icon}</span>
                {n.short}
              </button>
            );
          })}
          <button onClick={() => setMore(true)} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${MOBILE_MAIN.includes(current) ? "text-slate-400" : "text-teal-deep"}`}>
            <span className={`rounded-full px-4 py-1 ${MOBILE_MAIN.includes(current) ? "" : "bg-teal-soft"}`}><MoreHorizontal size={20} /></span>
            Više
          </button>
        </div>
      </nav>
      {more && <MoreSheet onClose={() => setMore(false)} current={current.path} />}
      <Toast />
    </div>
  );
}

export default function App() {
  const path = usePath();
  if (path === "/uvjeti" || path === "/privatnost") return <><Legal kind={path === "/uvjeti" ? "uvjeti" : "privatnost"} /><Toast /></>;
  if (path.startsWith("/app")) return <AppShell path={path.replace(/\/$/, "") || "/app"} />;
  return <><Landing /><Toast /></>;
}
