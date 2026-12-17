import { BookOpen, Boxes, ChefHat, Hotel, LayoutGrid, LogIn, LogOut, Menu, Receipt, Settings as SettingsIcon, ThermometerSnowflake, X } from "lucide-react";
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
import Prijava from "./pages/Prijava";
import { ThemeToggle } from "./components/ThemeToggle";
import { planShort } from "./lib/plans";

/** Prijavljeni testni korisnik (ili poziv na prijavu) u dnu izbornika. */
function SessionBlock({ compact = false, onDone }: { compact?: boolean; onDone?: () => void }) {
  const { testSession, userEmail, logoutTest, toast } = useStore();
  if (testSession) {
    const plan = planShort(testSession.plan);
    return (
      <div className={compact ? "px-5 py-4" : "px-2"} data-session-badge>
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-paper font-serif text-[15px] text-ink">{testSession.name.slice(0, 1).toUpperCase()}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-ink">{testSession.name}</span>
            <span className="block truncate text-[11.5px] text-muted">{plan} · testni pristup</span>
          </span>
          <button aria-label="Odjava" title="Odjava" className={`inline-flex shrink-0 items-center gap-1.5 rounded-md text-[12.5px] font-semibold text-stoneink hover:bg-sand hover:text-ink ${compact ? "px-2.5 py-1.5" : "h-8 w-8 justify-center"}`} onClick={() => { logoutTest(); toast("Odjavljen iz testnog pristupa."); onDone?.(); navigate("/prijava"); }}><LogOut size={15} strokeWidth={1.75} />{compact && " Odjava"}</button>
        </div>
      </div>
    );
  }
  return (
    <div className={compact ? "px-5 py-4" : "px-2"}>
      {userEmail ? <div className="truncate text-[12px] text-stoneink">{userEmail}</div> : (
        <button className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink" onClick={() => { onDone?.(); navigate("/prijava"); }}><LogIn size={14} strokeWidth={1.75} /> Prijava</button>
      )}
      <div className="mt-1.5 text-[11px] leading-snug text-muted">Dok se ne prijaviš, podaci ostaju samo u ovom pregledniku.</div>
    </div>
  );
}

interface NavItem { path: string; label: string; short: string; icon: ReactNode; el: () => JSX.Element }
const I = { size: 18, strokeWidth: 1.5 };
const NAV: NavItem[] = [
  { path: "/app", label: "Pregled", short: "Pregled", icon: <LayoutGrid {...I} />, el: Dashboard },
  { path: "/app/namirnice", label: "eRačun i namirnice", short: "Namirnice", icon: <Receipt {...I} />, el: Namirnice },
  { path: "/app/normativi", label: "Normativi i food cost", short: "Normativi", icon: <ChefHat {...I} />, el: Normativi },
  { path: "/app/skladiste", label: "Skladište i inventura", short: "Skladište", icon: <Boxes {...I} />, el: Skladiste },
  { path: "/app/hotel", label: "Doručak, banketi, otpad", short: "Hotel", icon: <Hotel {...I} />, el: HotelPage },
  { path: "/app/haccp", label: "HACCP evidencije", short: "HACCP", icon: <ThermometerSnowflake {...I} />, el: Haccp },
  { path: "/app/jelovnik", label: "Jelovnik i cjenik", short: "Jelovnik", icon: <BookOpen {...I} />, el: Jelovnik },
  { path: "/app/postavke", label: "Postavke i pretplata", short: "Postavke", icon: <SettingsIcon {...I} />, el: Postavke },
];
const MOBILE_MAIN = NAV.slice(0, 4);

function OutletSwitcher() {
  const { outlet, setOutlet, outlets } = useStore();
  const opts: { id: Outlet | "all"; label: string }[] = [{ id: "all", label: "Sva mjesta" }, ...outlets];
  if (outlets.length < 2) return null;
  return (
    <div className="no-scrollbar -mx-1 flex gap-5 overflow-x-auto px-1" role="tablist" aria-label="Prodajno mjesto">
      {opts.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={outlet === o.id}
          onClick={() => setOutlet(o.id)}
          className={`-mb-px whitespace-nowrap border-b py-1 text-[13px] font-semibold transition-colors ${outlet === o.id ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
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
      <div className="flex max-w-md animate-rise items-center gap-2.5 rounded-lg bg-ink px-4 py-2.5 text-[13px] font-medium text-white shadow-xl">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-forest-300" />
        {toastMsg}
      </div>
    </div>
  );
}

function MoreSheet({ onClose, current }: { onClose: () => void; current: string }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={onClose}>
      <div className="absolute inset-x-0 bottom-0 animate-rise rounded-t-xl border-t border-line bg-paper pb-[calc(env(safe-area-inset-bottom)+12px)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <span className="font-serif text-[22px] text-ink">Moduli</span>
          <button className="rounded-md p-1.5 text-muted hover:bg-sand" onClick={onClose} aria-label="Zatvori"><X size={18} strokeWidth={1.5} /></button>
        </div>
        <div>
          {NAV.map((n) => (
            <button key={n.path} onClick={() => { navigate(n.path); onClose(); }} className={`flex w-full items-center gap-3.5 border-b border-line px-5 py-3.5 text-left text-[15px] ${n.path === current ? "font-semibold text-ink" : "text-stoneink"}`}>
              <span className={n.path === current ? "text-ink" : "text-muted"}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </div>
        <div className="border-b border-line"><SessionBlock compact onDone={onClose} /></div>
        <button onClick={() => { navigate("/"); onClose(); }} className="w-full px-5 py-4 text-left text-[14px] font-semibold text-ink underline decoration-line underline-offset-4">O Horeviju i cijene</button>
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
    <div className="min-h-screen bg-canvas">
      <DemoBar />
      <aside className={`fixed bottom-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-side px-4 pb-5 pt-6 md:flex ${isDemo ? "top-[var(--demo-h,0px)]" : "top-0"}`}>
        <button className="px-2 text-left" onClick={() => navigate("/")} aria-label="Horevio početna">
          <Logo />
          <div className="mt-2 truncate text-[12px] text-muted">{state.settings.businessName || "Moj objekt"}</div>
        </button>
        <nav className="mt-8 flex flex-1 flex-col gap-0.5">
          {NAV.map((n) => {
            const active = n.path === current.path;
            return (
              <button key={n.path} onClick={() => navigate(n.path)} aria-current={active ? "page" : undefined} className={`relative flex items-center gap-3 rounded-md px-3 py-2 text-left text-[13.5px] transition-colors ${active ? "bg-paper font-semibold text-ink ring-1 ring-line" : "text-stoneink hover:bg-sidehover hover:text-ink"}`}>
                {active && <span className="absolute left-0 top-2 bottom-2 w-px bg-ink" />}
                <span className={active ? "text-ink" : "text-muted"}>{n.icon}</span>
                {n.label}
              </button>
            );
          })}
        </nav>
        {!isDemo && (
          <div className="border-t border-line px-2 pt-4">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Pogledaj primjer</div>
            <WorkspaceSwitch stacked />
          </div>
        )}
        <div className="mt-4 border-t border-line pt-4"><SessionBlock /></div>
        <div className="mt-3 flex items-center justify-between px-2"><span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Tema</span><ThemeToggle /></div>
      </aside>

      <div className="md:pl-[248px]">
        <header className={`sticky z-20 border-b border-line bg-canvas/90 backdrop-blur-md ${isDemo ? "top-[var(--demo-h,0px)]" : "top-0"}`}>
          <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 pb-0 pt-3 md:h-14 md:flex-row md:items-end md:justify-between md:px-10 md:pb-0 md:pt-0">
            <div className="flex items-center justify-between md:hidden">
              <button onClick={() => navigate("/")} aria-label="Horevio početna"><Logo size={22} /></button>
              <span className="flex items-center gap-1"><span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">{current.short}</span><ThemeToggle className="-mr-2" /></span>
            </div>
            <div className="hidden pb-4 text-[13px] text-muted md:block"><span className="text-stoneink">{state.settings.businessName || "Moj objekt"}</span> <span className="mx-1.5 text-line">/</span> <span className="font-semibold text-ink">{current.label}</span></div>
            <div className="md:pb-[13px]"><OutletSwitcher /></div>
            <div className="h-1 md:hidden" />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-8 md:px-10 md:pb-20 md:pt-10">
          <Page />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_MAIN.map((n) => {
            const active = n.path === current.path;
            return (
              <button key={n.path} onClick={() => navigate(n.path)} aria-current={active ? "page" : undefined} className={`relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[10.5px] font-semibold ${active ? "text-ink" : "text-muted"}`}>
                {active && <span className="absolute top-0 h-px w-8 bg-ink" />}
                {n.icon}
                {n.short}
              </button>
            );
          })}
          <button onClick={() => setMore(true)} className={`relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[10.5px] font-semibold ${MOBILE_MAIN.includes(current) ? "text-muted" : "text-ink"}`}>
            {!MOBILE_MAIN.includes(current) && <span className="absolute top-0 h-px w-8 bg-ink" />}
            <Menu {...I} />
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
  if (path === "/prijava" || path === "/prijava/") return <><Prijava /><Toast /></>;
  if (path.startsWith("/app")) return <AppShell path={path.replace(/\/$/, "") || "/app"} />;
  return <><Landing /><Toast /></>;
}
