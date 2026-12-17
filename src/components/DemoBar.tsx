import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore, type TourStep } from "../store";
import { navigate } from "../router";
import type { WorkspaceKind } from "../lib/types";

const STEPS: { step: TourStep; title: string; text: string; path: string }[] = [
  { step: 1, title: "Stigao je eRačun s poskupljenjem", text: "Učitaj primjer računa i gledaj kako pogođena jela mijenjaju food cost i maržu.", path: "/app/namirnice" },
  { step: 2, title: "Što ako namirnica poskupi 15 %?", text: "Food cost i marža svakog pogođenog jela, i kolika bi trebala biti nova cijena.", path: "/app/normativi" },
  { step: 3, title: "Doručak za 65 gostiju: jesi li u budžetu?", text: "Švedski stol složen po gostu, trošak po osobi uz budžet.", path: "/app/hotel" },
  { step: 4, title: "Zakonski cjenik u jednom kliku", text: "CSV i XML s aktualnom i baznom cijenom, za objavu po NN 132/2026.", path: "/app/jelovnik" },
];

/** Tekstualni prekidač radnog prostora: Restoran | Hotel | Moji podaci. */
export function WorkspaceSwitch({ stacked = false }: { compact?: boolean; stacked?: boolean }) {
  const { state, switchWorkspace, leaveDemo } = useStore();
  const opts: { id: WorkspaceKind; label: string }[] = [
    { id: "demo-restoran", label: "Restoran" },
    { id: "demo-hotel", label: "Hotel" },
    { id: "own", label: "Moji podaci" },
  ];
  if (stacked) {
    return (
      <div className="flex flex-col">
        {opts.map((o) => (
          <button key={o.id} onClick={() => (o.id === "own" ? leaveDemo() : switchWorkspace(o.id))} className={`flex items-center justify-between py-1.5 text-left text-[13px] transition-colors ${state.kind === o.id ? "font-semibold text-ink" : "text-stoneink hover:text-ink"}`}>
            {o.id === "own" ? "Moji podaci" : `Primjer · ${o.label.toLowerCase()}`}
            {state.kind === o.id && <Check size={14} strokeWidth={1.75} />}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="inline-flex items-center rounded-md border border-line bg-paper p-0.5" role="group" aria-label="Radni prostor">
      {opts.map((o) => (
        <button
          key={o.id}
          onClick={() => (o.id === "own" ? leaveDemo() : switchWorkspace(o.id))}
          aria-pressed={state.kind === o.id}
          className={`whitespace-nowrap rounded-[4px] px-2 py-[3px] text-[12px] font-semibold transition-colors ${state.kind === o.id ? "bg-ink text-white" : "text-stoneink hover:text-ink"}`}
        >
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
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<TourStep[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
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
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", h);
    window.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); window.removeEventListener("keydown", k); };
  }, [open]);

  const run = (s: (typeof STEPS)[number]) => {
    setDone((d) => (d.includes(s.step) ? d : [...d, s.step]));
    setOpen(false);
    if (s.step === 3 && state.kind !== "demo-hotel") {
      switchWorkspace("demo-hotel");
      toast("Otvoren je Hotel Vidikovac, doručak je tamo.");
      setTimeout(() => requestTour(3), 60);
    } else requestTour(s.step);
    navigate(s.path);
  };
  const next = STEPS.find((s) => !done.includes(s.step));
  const name = state.settings.businessName.replace(/\s*\(fiktivno\)\s*/i, "");

  return (
    <div ref={ref} className="sticky top-0 z-40 border-b border-line bg-sand">
      <div className="mx-auto flex h-10 items-center justify-between gap-3 px-3 md:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-ochre" aria-hidden />
          <span className="sr-only min-[420px]:not-sr-only truncate text-[12.5px] text-stoneink"><span className="font-semibold text-ink">Primjer</span><span className="hidden sm:inline"> · {name} · izmišljeni podaci</span></span>
          <WorkspaceSwitch />
        </div>
        {next && (
          <button onClick={() => run(next)} className="hidden min-w-0 items-center gap-1.5 truncate text-[12.5px] text-stoneink hover:text-ink lg:inline-flex">
            <span className="font-mono text-[11px] text-muted">0{next.step}</span> {next.title} <ArrowRight size={13} strokeWidth={1.75} />
          </button>
        )}
        <div className="flex shrink-0 items-center gap-1">
        <button onClick={() => navigate("/prijava")} className="hidden rounded-md px-2 py-1 text-[12.5px] font-semibold text-stoneink hover:bg-paper hover:text-ink md:inline-flex">Prijava</button>
        <div className="relative shrink-0" ref={pop}>
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] font-semibold text-ink hover:bg-paper">
            <span className="hidden sm:inline">Vođena tura</span><span className="sm:hidden">Tura</span>
            <span className="num font-normal text-muted">{done.length}/4</span>
            <ChevronDown size={14} strokeWidth={1.75} className={`transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div className="absolute right-0 top-[calc(100%+6px)] w-[min(92vw,380px)] animate-rise overflow-hidden rounded-xl border border-line bg-paper shadow-xl">
              <div className="border-b border-line px-5 py-4">
                <div className="font-serif text-[20px] leading-tight text-ink">Vođena tura</div>
                <div className="mt-0.5 text-[13px] text-stoneink">Četiri situacije iz prave kuhinje, na izmišljenim podacima.</div>
              </div>
              <ol>
                {STEPS.map((s) => (
                  <li key={s.step} className="border-b border-line last:border-b-0">
                    <button onClick={() => run(s)} className="group flex w-full items-start gap-4 px-5 py-3.5 text-left hover:bg-tint">
                      <span className={`mt-0.5 font-mono text-[11px] ${done.includes(s.step) ? "text-positive" : "text-muted"}`}>{done.includes(s.step) ? <Check size={14} strokeWidth={2} /> : `0${s.step}`}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-semibold leading-snug text-ink">{s.title}</span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-stoneink">{s.text}</span>
                      </span>
                      <ArrowRight size={14} strokeWidth={1.5} className="mt-1 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                    </button>
                  </li>
                ))}
              </ol>
              <div className="flex items-center justify-between gap-4 border-t border-line bg-tint px-5 py-3">
                <button
                  onClick={() => { setOpen(false); leaveDemo(); navigate("/app"); toast("Primjer je zatvoren. Ovo je tvoj prostor."); }}
                  className="text-[13px] font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                >
                  Pređi na svoje podatke
                </button>
                <button onClick={() => { setOpen(false); navigate("/prijava"); }} className="text-[13px] font-semibold text-stoneink hover:text-ink">Prijava</button>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
