import { BookOpen, ChefHat, Hotel, LayoutDashboard, Receipt, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { navigate, usePath } from "./router";
import { useStore } from "./store";
import { OUTLETS } from "./lib/constants";
import type { Outlet } from "./lib/types";
import { SampleBanner } from "./components/SampleBanner";
import Landing from "./pages/Landing";
import { Logo } from "./components/Logo";
import Dashboard from "./pages/Dashboard";
import Namirnice from "./pages/Namirnice";
import Normativi from "./pages/Normativi";
import HotelPage from "./pages/Hotel";
import Jelovnik from "./pages/Jelovnik";

const NAV: { path: string; label: string; short: string; icon: ReactNode; el: () => JSX.Element }[] = [
  { path: "/", label: "Pregled", short: "Pregled", icon: <LayoutDashboard size={20} />, el: Dashboard },
  { path: "/namirnice", label: "eRačun i namirnice", short: "Namirnice", icon: <Receipt size={20} />, el: Namirnice },
  { path: "/normativi", label: "Normativi i food cost", short: "Normativi", icon: <ChefHat size={20} />, el: Normativi },
  { path: "/hotel", label: "Doručak i otpad", short: "Hotel", icon: <Hotel size={20} />, el: HotelPage },
  { path: "/jelovnik", label: "Jelovnik i cjenik", short: "Jelovnik", icon: <BookOpen size={20} />, el: Jelovnik },
];

function OutletSwitcher() {
  const { outlet, setOutlet } = useStore();
  const opts: { id: Outlet | "all"; label: string }[] = [{ id: "all", label: "Svi objekti" }, ...OUTLETS];
  return (
    <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Prodajno mjesto">
      {opts.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={outlet === o.id}
          onClick={() => setOutlet(o.id)}
          className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
            outlet === o.id ? "bg-teal-deep text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
          }`}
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
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 md:bottom-8">
      <div className="rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-xl">{toastMsg}</div>
    </div>
  );
}

export default function App() {
  const path = usePath();
  const { state } = useStore();
  if (path === "/landing") return <Landing />;
  const current = NAV.find((n) => n.path === path) ?? NAV[0];
  const Page = current.el;

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-teal-deep px-4 py-6 text-white md:flex">
        <div className="px-2">
          <Logo light />
          <div className="mt-1 truncate pl-[42px] text-xs text-white/50">{state.settings.businessName || "Moj objekt"}</div>
        </div>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map((n) => {
            const active = n.path === current.path;
            return (
              <button
                key={n.path}
                onClick={() => navigate(n.path)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                  active ? "bg-white text-teal-deep shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {n.icon}
                {n.label}
              </button>
            );
          })}
        </nav>
        <button onClick={() => navigate("/landing")} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-white/60 hover:bg-white/10 hover:text-white">
          <Sparkles size={16} /> O Horeviju i cijene
        </button>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-alabaster/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-8">
            <div className="flex items-center justify-between md:hidden">
              <Logo />
              <button onClick={() => navigate("/landing")} className="text-xs font-medium text-teal-deep">O aplikaciji</button>
            </div>
            <div className="hidden text-sm font-medium text-slate-500 md:block">{current.label}</div>
            <OutletSwitcher />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:px-8 md:pb-16 md:pt-8">
          <SampleBanner />
          <Page />
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {NAV.map((n) => {
            const active = n.path === current.path;
            return (
              <button key={n.path} onClick={() => navigate(n.path)} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${active ? "text-teal-deep" : "text-slate-400"}`}>
                <span className={`rounded-full px-4 py-1 transition ${active ? "bg-teal-soft" : ""}`}>{n.icon}</span>
                {n.short}
              </button>
            );
          })}
        </div>
      </nav>
      <Toast />
    </div>
  );
}
