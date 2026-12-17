import { Building2, Check, CloudUpload, CreditCard, Database, Download, LogIn, LogOut, RotateCcw, Trash2, Upload, User } from "lucide-react";
import { navigate, withBase } from "../router";
import { useTheme, type ThemePref } from "../lib/theme";
import { canEnableOutlet, planLimits, planShort } from "../lib/plans";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import type { BillingInterval, PlanId } from "../lib/types";
import { PLANS } from "../lib/constants";
import { normalizeState, emptyState } from "../lib/state";
import { downloadText } from "../lib/download";
import { eur, localTodayIso } from "../lib/format";
import { billingStatus, startCheckout } from "../services/billing";
import { supabaseConfigured } from "../services/config";
import { signOut } from "../services/auth";
import { mySubscription, pushSnapshot } from "../services/sync";
import { AuthModal } from "../components/AuthModal";
import { Card, Field, NumInput, PageHeader, SectionTitle, Segmented, StatusPill, Tabs } from "../components/ui";

type Tab = "objekt" | "pretplata" | "racun" | "izgled" | "podaci";

function Izgled() {
  const { pref, resolved, set } = useTheme();
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle title="Tema" />
        <div className="space-y-4 p-5">
          <Segmented value={pref} onChange={(v: ThemePref) => set(v)} items={[{ id: "light", label: "Svijetli" }, { id: "dark", label: "Tamni" }, { id: "system", label: "Sustav" }]} />
          <p className="text-sm text-stoneink">{pref === "system" ? `Prati postavku uređaja. Trenutno: ${resolved === "dark" ? "tamna" : "svijetla"}.` : pref === "dark" ? "Topla tamna tema za večernju smjenu i slabije osvijetljene kuhinje." : "Svijetla tema, papir i tinta."} Ispis normativa, jelovnika i ponuda uvijek je na svijetlom papiru.</p>
        </div>
      </Card>
    </div>
  );
}

function Objekt() {
  const { state, update, isDemo, toast } = useStore();
  
  const s = state.settings;
  const limit = planLimits(s.plan).outlets;
  const setS = (patch: Partial<typeof s>) => update((st) => ({ ...st, settings: { ...st.settings, ...patch } }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle icon={<Building2 size={18} />} title="Podaci objekta" />
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          <Field label="Naziv objekta" className="sm:col-span-2"><input className="input" value={s.businessName} onChange={(e) => setS({ businessName: e.target.value })} /></Field>
          <Field label="OIB"><input className="input" inputMode="numeric" maxLength={11} value={s.oib} onChange={(e) => setS({ oib: e.target.value.replace(/\D/g, "") })} /></Field>
          <Field label="Vrsta objekta"><input className="input" value={s.objectType} onChange={(e) => setS({ objectType: e.target.value })} placeholder="npr. Restoran" /></Field>
          <Field label="Adresa" className="sm:col-span-2"><input className="input" value={s.address} onChange={(e) => setS({ address: e.target.value })} /></Field>
          <Field label="Oznaka prodajnog mjesta"><input className="input" value={s.outletCode} onChange={(e) => setS({ outletCode: e.target.value })} /></Field>
          <Field label="Ciljani food cost (%)"><NumInput value={s.targetFoodCost} step="1" min={1} onChange={(n) => setS({ targetFoodCost: Math.max(1, n) })} /></Field>
          <p className="text-xs text-slate-500 sm:col-span-2">OIB, vrsta, adresa i oznaka koriste se u nazivu datoteke zakonskog cjenika.</p>
        </div>
      </Card>
      <Card>
        <SectionTitle icon={<Building2 size={18} />} title="Prodajna mjesta" />
        <div className="space-y-2 p-5">
          {s.outlets.map((o, idx) => (
            <div key={o.id} className="flex items-center gap-3 rounded-xl border border-line p-2.5">
              <input type="checkbox" className="h-4 w-4 accent-forest" checked={o.enabled} aria-label={`Uključi ${o.label}`}
                onChange={(e) => {
                  if (e.target.checked && !isDemo && !canEnableOutlet(s.plan, s.outlets.filter((x) => x.enabled).length)) { toast(`Paket ${PLANS.find((p) => p.id === s.plan)?.name} dopušta ${limit} ${limit === 1 ? "prodajno mjesto" : "prodajna mjesta"}. Paket mijenjaš u Pretplati.`); return; }
                  const outlets = s.outlets.map((x, i) => (i === idx ? { ...x, enabled: e.target.checked } : x));
                  if (outlets.some((x) => x.enabled)) setS({ outlets });
                }} />
              <input className="input py-1.5" value={o.label} onChange={(e) => setS({ outlets: s.outlets.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)) })} aria-label="Naziv prodajnog mjesta" />
            </div>
          ))}
          <p className="pt-1 text-xs text-slate-500">{isDemo ? "Paket Hotel uključuje do 4 prodajna mjesta." : `Tvoj paket (${PLANS.find((p) => p.id === s.plan)?.name}) dopušta ${limit} ${limit === 1 ? "prodajno mjesto" : "prodajna mjesta"}.`} Barem jedno mora ostati uključeno.</p>
        </div>
      </Card>
    </div>
  );
}

function Pretplata() {
  const { state, update, isDemo, userEmail, toast, testSession } = useStore();
  const [interval, setBillingInterval] = useState<BillingInterval>(state.settings.billing);
  const [billingOn, setBillingOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<PlanId | null>(null);
  const [auth, setAuth] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [sub, setSub] = useState<{ plan: string; status: string } | null>(null);
  useEffect(() => { billingStatus().then((b) => setBillingOn(b.configured)); }, []);
  useEffect(() => { if (userEmail) mySubscription().then(setSub).catch(() => {}); }, [userEmail]);

  const choose = async (plan: PlanId) => {
    setMsg(null);
    if (testSession && !isDemo) {
      update((s) => ({ ...s, settings: { ...s.settings, plan, billing: interval } }));
      toast(`Testni paket: ${planShort(plan)}`);
      return;
    }
    if (plan === "free") {
      update((s) => ({ ...s, settings: { ...s.settings, plan: "free", billing: interval } }));
      toast("Aktivan je besplatni paket.");
      return;
    }
    if (isDemo) return setMsg("U simulaciji se plaćanje ne pokreće. Pređi na svoje podatke da pokreneš pravu pretplatu.");
    if (!billingOn) return setMsg("Online plaćanje još nije uključeno na ovoj instalaciji (STRIPE_SECRET_KEY i cjenovni ID-jevi). Paket je zabilježen lokalno.");
    if (supabaseConfigured && !userEmail) return setAuth(true);
    setBusy(plan);
    try {
      location.href = await startCheckout(plan, interval, userEmail ?? undefined);
    } catch (e) {
      setMsg((e as Error).message);
      setBusy(null);
    }
  };

  return (
    <>
      {testSession && !isDemo && <div className="mb-5 rounded-lg border border-line border-l-2 border-l-ochre bg-paper px-4 py-3 text-sm text-ink" data-test-plan-note><b>Testni način.</b> Paket mijenjaš jednim klikom, bez plaćanja. Ograničenja paketa (prodajna mjesta, broj normativa, čitanje fotografije) odmah vrijede.</div>}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-slate-600">Trenutni paket: <b className="text-ink">{PLANS.find((p) => p.id === state.settings.plan)?.name}</b>{sub && <> · u oblaku: <b>{sub.plan}</b> ({sub.status})</>}</div>
        <div className="inline-flex rounded-lg border border-line bg-paper p-0.5">
          {(["monthly", "yearly"] as const).map((i) => <button key={i} onClick={() => setBillingInterval(i)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${interval === i ? "bg-ink text-white" : "text-stoneink hover:text-ink"}`}>{i === "monthly" ? "Mjesečno" : "Godišnje · 2 mjeseca gratis"}</button>)}
        </div>
      </div>
      <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
        {PLANS.map((p) => {
          const active = state.settings.plan === p.id;
          const price = interval === "monthly" ? p.monthly : p.yearly;
          return (
            <div key={p.id} className={`flex flex-col p-6 ${active ? "bg-paper" : "bg-canvas"}`}>
              <div className="flex items-center justify-between"><div className="font-serif text-[24px] leading-none text-ink">{p.name}</div>{active && <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-forest">Aktivno</span>}</div>
              <div className="mt-1 text-xs text-slate-500">{p.tagline}</div>
              <div className="mt-4 flex items-baseline gap-1"><span className="num font-serif text-[40px] leading-none tracking-[-0.02em] text-ink">{eur(price).replace(",00", "")}</span><span className="text-sm text-slate-500">{p.id === "free" ? "zauvijek" : interval === "monthly" ? "/ mj." : "/ god."}</span></div>
              <ul className="mt-5 flex-1 border-t border-line text-sm text-ink">{p.features.map((f) => <li key={f} className="flex gap-2.5 border-b border-line py-2.5"><Check size={15} strokeWidth={1.6} className="mt-0.5 shrink-0 text-forest" />{f}</li>)}</ul>
              <button className={`mt-5 w-full ${active ? "btn-ghost" : "btn-primary"}`} disabled={busy !== null} onClick={() => choose(p.id)}>{busy === p.id ? "Preusmjeravam…" : active ? "Trenutni paket" : testSession && !isDemo ? "Uključi (test)" : p.id === "free" ? "Prebaci na besplatno" : "Odaberi i plati"}</button>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <CreditCard size={14} /> Plaćanje karticom preko Stripea:
        {billingOn === null ? "provjera…" : <StatusPill ok={billingOn} okText="uključeno" badText="nije uključeno" />}
      </div>
      {msg && <div className="mt-4 rounded-lg border border-line bg-paper px-4 py-3 text-sm text-ink border-l-2 border-l-ochre">{msg}</div>}
      {auth && <AuthModal initial="signup" onClose={() => setAuth(false)} />}
    </>
  );
}

function Racun() {
  const { state, userEmail, setUserEmail, lastSync, syncError, toast, testSession, logoutTest } = useStore();
  const [auth, setAuth] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle icon={<User size={18} />} title="Korisnički račun" />
        <div className="space-y-4 p-5 text-sm">
          <div className="flex items-center justify-between"><span className="text-slate-500">Način rada</span><StatusPill ok={supabaseConfigured} okText="Oblak (Supabase)" badText="Lokalno" /></div>
          <div className="flex items-center justify-between"><span className="text-slate-500">Prijavljen</span><span className="font-medium text-ink">{userEmail ?? "–"}</span></div>
          {testSession ? (
            <>
              <div className="flex items-center justify-between"><span className="text-slate-500">Pristup</span><span className="font-medium text-ink">Interni testni · {PLANS.find((p) => p.id === testSession.plan)?.name}</span></div>
              <button className="btn-ghost w-full" onClick={() => { logoutTest(); toast("Odjavljen iz testnog pristupa."); navigate("/prijava"); }}><LogOut size={16} /> Odjava</button>
            </>
          ) : userEmail ? (
            <button className="btn-ghost w-full" onClick={async () => { await signOut(); setUserEmail(null); toast("Odjava uspješna."); }}><LogOut size={16} /> Odjava</button>
          ) : (
            <>
              <button className="btn-primary w-full" onClick={() => navigate("/prijava")}><LogIn size={16} /> Interna testna prijava</button>
              <button className="btn-ghost w-full" onClick={() => setAuth(true)}>Prijava ili registracija (oblak)</button>
            </>
          )}
        </div>
      </Card>
      <Card>
        <SectionTitle icon={<CloudUpload size={18} />} title="Sinkronizacija" />
        <div className="space-y-4 p-5 text-sm">
          <p className="text-slate-600">Kad ste prijavljeni, vlastiti podaci se automatski spremaju u oblak nekoliko sekundi nakon svake promjene. Simulacija se nikad ne sinkronizira.</p>
          <div className="flex items-center justify-between"><span className="text-slate-500">Zadnja sinkronizacija</span><span className="font-medium">{lastSync ? new Date(lastSync).toLocaleString("hr-HR") : "–"}</span></div>
          {syncError && <div className="rounded-lg border border-line bg-paper px-3 py-2 text-terra border-l-2 border-l-terra">{syncError}</div>}
          <button className="btn-ghost w-full" disabled={!userEmail || state.kind !== "own" || busy} onClick={async () => { setBusy(true); try { await pushSnapshot(state); toast("Spremljeno u oblak."); } catch (e) { toast((e as Error).message); } finally { setBusy(false); } }}><CloudUpload size={16} /> Spremi sada</button>
        </div>
      </Card>
      {auth && <AuthModal onClose={() => setAuth(false)} />}
    </div>
  );
}

function Podaci() {
  const { state, replace, isDemo, switchWorkspace, toast } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle icon={<Database size={18} />} title="Sigurnosna kopija" />
        <div className="space-y-3 p-5">
          <p className="text-sm text-slate-500">Bez prijave podaci postoje samo u ovom pregledniku. Kopiju preuzmi barem jednom tjedno.</p>
          <button className="btn-primary w-full" onClick={() => { downloadText(`horevio-kopija-${localTodayIso()}.json`, JSON.stringify(state, null, 2), "application/json"); toast("Sigurnosna kopija preuzeta."); }}><Download size={16} /> Izvoz JSON sigurnosne kopije</button>
          <button className="btn-ghost w-full" onClick={() => fileRef.current?.click()}><Upload size={16} /> Uvoz JSON sigurnosne kopije</button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              const next = normalizeState(JSON.parse(await f.text()), "own");
              if (confirm("Zamijeniti vlastite podatke podacima iz kopije?")) { replace(next); toast("Kopija vraćena."); }
            } catch (err) {
              alert(err instanceof Error ? err.message : "Neispravna datoteka.");
            }
          }} />
          <div className="pt-1 text-xs text-slate-400">{state.ingredients.length} namirnica · {state.dishes.length} normativa · {state.waste.length} unosa otpada · {state.tempLogs.length} HACCP mjerenja</div>
        </div>
      </Card>
      <Card>
        <SectionTitle icon={<RotateCcw size={18} />} title="Radni prostor" />
        <div className="space-y-3 p-5">
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost" onClick={() => switchWorkspace("demo-restoran")}>Simulacija: restoran</button>
            <button className="btn-ghost" onClick={() => switchWorkspace("demo-hotel")}>Simulacija: hotel</button>
          </div>
          {isDemo ? (
            <button className="btn-ghost w-full" onClick={() => { switchWorkspace(state.kind); toast("Simulacija vraćena na početne podatke."); }}><RotateCcw size={16} /> Vrati simulaciju na početak</button>
          ) : (
            <button className="btn-danger w-full" onClick={() => { if (confirm("Trajno obrisati sve vlastite podatke na ovom uređaju? Prije brisanja preuzmi kopiju.")) { replace(emptyState()); toast("Podaci obrisani."); } }}><Trash2 size={16} /> Obriši vlastite podatke</button>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function Postavke() {
  const { toast, update } = useStore();
  const [tab, setTab] = useState<Tab>("objekt");
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const status = p.get("placanje");
    if (status === "uspjeh") {
      const plan = p.get("plan");
      if (plan === "restoran" || plan === "hotel") update((s) => ({ ...s, settings: { ...s.settings, plan } }));
      setTab("pretplata");
      toast("Plaćanje je uspjelo. Pretplata je aktivna.");
      history.replaceState(null, "", withBase("/app/postavke"));
    } else if (status === "odustao") {
      setTab("pretplata");
      toast("Plaćanje je prekinuto.");
      history.replaceState(null, "", withBase("/app/postavke"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <PageHeader title="Postavke i pretplata" subtitle="Podaci objekta, prodajna mjesta, paket, korisnički račun i sigurnosna kopija." />
      <Tabs value={tab} onChange={setTab} items={[{ id: "objekt", label: "Objekt" }, { id: "pretplata", label: "Pretplata" }, { id: "racun", label: "Račun i oblak" }, { id: "izgled", label: "Izgled" }, { id: "podaci", label: "Podaci" }]} />
      {tab === "objekt" && <Objekt />}
      {tab === "pretplata" && <Pretplata />}
      {tab === "racun" && <Racun />}
      {tab === "izgled" && <Izgled />}
      {tab === "podaci" && <Podaci />}
    </>
  );
}
