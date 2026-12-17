import { Building2, Check, ChevronDown, ChevronUp, Coffee, FileSpreadsheet, FileUp, LogOut, Sparkles, TrendingUp, UtensilsCrossed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore, type TourStep } from "../store";
import { navigate } from "../router";
import type { WorkspaceKind } from "../lib/types";

const STEPS: { step: TourStep; title: string; text: string; icon: JSX.Element; path: string }[] = [
  { step: 1, title: "Uvezi eRačun i vidi poskupljenje uživo", text: "Fiktivni XML račun dobavljača mijenja cijene, a pogođena jela mijenjaju boju.", icon: <FileUp size={18} />, path: "/app/namirnice" },
  { step: 2, title: "Simuliraj +15 % na ključnoj namirnici", text: "Food cost i marža svih pogođenih jela, uz prijedlog nove cijene.", icon: <TrendingUp size={18} />, path: "/app/normativi" },
  { step: 3, title: "Trošak doručka za 65 gostiju", text: "Švedski stol, trošak po gostu i usporedba s budžetom.", icon: <Coffee size={18} />, path: "/app/hotel" },
  { step: 4, title: "Izvezi zakonski CSV/XML cjenik", text: "Aktualna i bazna cijena, spremno za objavu na webu (NN 132/2026).", icon: <FileSpreadsheet size={18} />, path: "/app/jelovnik" },
];

export function WorkspaceSwitch({ compact = false, stacked = false }: { compact?: boolean; stacked?: boolean }) {
  const { state, switchWorkspace, leaveDemo } = useStore();
  const opts: { id: WorkspaceKind; label: string; icon: JSX.Element }[] = [
    { id: "demo-restoran", label: compact ? "Restoran" : "Restoran demo", icon: <UtensilsCrossed size={14} /> },
    { id: "demo-hotel", label: compact ? "Hotel" : "Hotel demo", icon: <Building2 size={14} /> },
    { id: "own", label: compact ? "Moji podaci" : "Vlastiti podaci", icon: <Check size={14} /> },
  ];
  return (
    <div className={stacked ? "grid gap-1 rounded-xl bg-white/10 p-1 ring-1 ring-white/15" : "inline-flex rounded-xl bg-white/10 p-1 ring-1 ring-white/15"}>
      {opts.map((o) => (
        <button
          key={o.id}
          onClick={() => (o.id === "own" ? leaveDemo() : switchWorkspace(o.id))}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${state.kind === o.id ? "bg-white text-teal-deep shadow" : "text-white/80 hover:text-white"}`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function DemoBar() {
  const { isDemo } = useStore();
  return isDemo ? <DemoBarInner /> : null;
}

function DemoBarInner() {
  const { state, requestTour, switchWorkspace, leaveDemo, toast } = useStore();
  const [open, setOpen] = useState(() => typeof window === "undefined" || window.innerWidth >= 768);
  const [done, setDone] = useState<TourStep[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty("--demo-h", el.offsetHeight + "px"));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.setProperty("--demo-h", "0px");
    };
  }, []);

  const run = (s: (typeof STEPS)[number]) => {
    setDone((d) => (d.includes(s.step) ? d : [...d, s.step]));
    if (s.step === 3 && state.kind !== "demo-hotel") {
      switchWorkspace("demo-hotel");
      toast("Prebačeno na Hotel Vidikovac (fiktivno) za scenarij doručka.");
      setTimeout(() => requestTour(3), 60);
    } else requestTour(s.step);
    navigate(s.path);
  };

  return (
    <div ref={ref} className="sticky top-0 z-40 bg-gradient-to-r from-[#08302F] via-teal-deep to-[#0E4A47] text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex items-center gap-2.5 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-950">
            <Sparkles size={12} /> Simulacija · fiktivni podaci
          </span>
          <span className="hidden font-medium text-white/90 sm:inline">{state.settings.businessName}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <WorkspaceSwitch compact />
          <button onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white/85 ring-1 ring-white/20 hover:bg-white/10">
            Vođena tura {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button
            onClick={() => {
              leaveDemo();
              navigate("/app");
              toast("Simulacija očišćena. Ovo su vaši podaci.");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-teal-deep hover:bg-teal-soft"
          >
            <LogOut size={14} /> Pređi na svoje podatke (očisti simulaciju)
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-white/10">
          <div className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 md:grid md:grid-cols-4 md:px-6">
            {STEPS.map((s) => (
              <button key={s.step} onClick={() => run(s)} className="group flex min-w-[240px] items-start gap-3 rounded-xl bg-white/[0.07] p-3 text-left ring-1 ring-white/10 transition hover:bg-white/[0.14] md:min-w-0">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${done.includes(s.step) ? "bg-emerald-400 text-emerald-950" : "bg-white/15 text-white"}`}>
                  {done.includes(s.step) ? <Check size={16} /> : s.icon}
                </span>
                <span>
                  <span className="block text-[13px] font-semibold leading-snug">{s.step}. {s.title}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-white/60">{s.text}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
