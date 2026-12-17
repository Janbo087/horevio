import { ArrowLeft, ArrowRight, LogOut, Mail } from "lucide-react";
import { useState } from "react";
import { navigate } from "../router";
import { useStore } from "../store";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
import { Field, Segmented, Tabs } from "../components/ui";
import { planShort } from "../lib/plans";
import type { PlanId } from "../lib/types";
import { supabaseConfigured } from "../services/config";
import { magicLink } from "../services/auth";
import { TEST_ACCESS_CODE, TEST_PROFILES, hasProfileData, profileForEmail, validateTestLogin, type TestProfile, type TestSeed } from "../services/testAuth";

const planName = (id: PlanId) => planShort(id);

function TestLogin() {
  const { loginTest, testSession, logoutTest, toast } = useStore();
  const [seed, setSeed] = useState<TestSeed>("primjer");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const enter = (p: TestProfile) => {
    loginTest(p, seed);
    toast(`Prijavljen: ${p.name} · paket ${planName(p.plan)}`);
    navigate("/app");
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateTestLogin(email, code);
    setError(err);
    if (!err) enter(profileForEmail(email, name));
  };

  if (testSession) {
    return (
      <div className="space-y-5">
        <div className="rounded-lg border border-line bg-canvas p-5">
          <div className="label !mb-1">Prijavljen</div>
          <div className="font-serif text-[24px] leading-tight text-ink">{testSession.name}</div>
          <div className="mt-1 text-[13px] text-stoneink">{testSession.email} · paket {planName(testSession.plan)}</div>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button className="btn-primary flex-1 py-3" onClick={() => navigate("/app")}>Otvori aplikaciju <ArrowRight size={16} strokeWidth={1.75} /></button>
          <button className="btn-ghost flex-1 py-3" onClick={() => { logoutTest(); toast("Odjavljen iz testnog pristupa."); }}><LogOut size={16} strokeWidth={1.75} /> Odjava</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label !mb-0">Početni podaci</span>
        <Segmented size="sm" value={seed} onChange={setSeed} items={[{ id: "primjer", label: "Primjer podataka" }, { id: "prazno", label: "Prazan prostor" }]} />
      </div>
      <ul className="mt-4 border-t border-line">
        {TEST_PROFILES.map((p) => {
          const saved = hasProfileData(p.id);
          return (
            <li key={p.id} className="border-b border-line">
              <button onClick={() => enter(p)} className="group flex w-full items-center gap-4 py-4 text-left" data-test-profile={p.id}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-canvas font-serif text-[18px] text-ink">{p.name.split(" ")[1]?.[0]?.toUpperCase() ?? "T"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-ink">{p.name}</span>
                  <span className="block truncate text-[12.5px] text-stoneink">{p.email} · paket {planName(p.plan)}{saved ? " · nastavljaš gdje si stao" : ""}</span>
                </span>
                <span className="btn-primary px-3.5 py-2 text-[13px]">Uđi <ArrowRight size={14} strokeWidth={1.75} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[12px] text-muted">Primjer podataka puni profil izmišljenim objektom (Bistro Vala ili Hotel Vidikovac) samo kod prvog ulaza. Nakon toga nastavljaš sa svojim izmjenama.</p>

      <form onSubmit={submit} className="mt-8 border-t border-line pt-6" noValidate>
        <div className="eyebrow mb-4">Ili upiši ručno</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="E-mail" className="sm:col-span-2"><input className="input" type="email" autoComplete="off" placeholder="test-hotel@horevio.local" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Ime objekta (neobavezno)"><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="npr. Konoba Primjer" /></Field>
          <Field label={`Testni kod (${TEST_ACCESS_CODE})`}><input className="input" inputMode="numeric" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} placeholder="••••" /></Field>
        </div>
        {error && <div className="mt-3 rounded-lg border border-line border-l-2 border-l-terra bg-paper px-3 py-2 text-sm text-terra" role="alert">{error}</div>}
        <button type="submit" className="btn-ghost mt-4 w-full py-3">Prijavi se</button>
        <p className="mt-2 text-[12px] text-muted">Poznati testni e-mail otvara taj profil. Bilo koji drugi otvara novi prazni profil na paketu Besplatno.</p>
      </form>
    </div>
  );
}

function EmailLogin() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await magicLink(email.trim());
      setMsg({ ok: true, text: "Poslali smo poveznicu za prijavu na " + email.trim() + "." });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={send} className="space-y-4">
      {!supabaseConfigured && (
        <div className="rounded-lg border border-line border-l-2 border-l-ochre bg-canvas px-4 py-3 text-[13.5px] leading-relaxed text-ink">
          Prijava e-mailom proradit će kad se poveže Supabase (VITE_SUPABASE_URL i VITE_SUPABASE_ANON_KEY na Cloudflare Pages). Do tada koristi internu testnu prijavu.
        </div>
      )}
      <Field label="E-mail"><input className="input" type="email" autoComplete="email" value={email} disabled={!supabaseConfigured} onChange={(e) => setEmail(e.target.value)} /></Field>
      <button type="submit" className="btn-primary w-full py-3" disabled={!supabaseConfigured || busy || !email.includes("@")}><Mail size={16} strokeWidth={1.75} /> {busy ? "Šaljem…" : "Pošalji poveznicu za prijavu"}</button>
      {msg && <div className={`rounded-lg border border-line border-l-2 bg-paper px-3 py-2 text-sm ${msg.ok ? "border-l-positive text-positive" : "border-l-terra text-terra"}`}>{msg.text}</div>}
      <p className="text-[12px] text-muted">Bez lozinke: link stiže e-mailom i vrijedi jednom.</p>
    </form>
  );
}

export default function Prijava() {
  const [tab, setTab] = useState<"test" | "email">("test");
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-5 md:px-10">
          <button onClick={() => navigate("/")} aria-label="Horevio početna"><Logo /></button>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button className="btn-quiet text-[13.5px]" onClick={() => navigate("/")}><ArrowLeft size={15} strokeWidth={1.75} /> Početna</button>
          </div>
        </div>
      </header>
      <main className="mx-auto grid max-w-[1180px] gap-12 px-5 pb-24 pt-12 md:px-10 md:pt-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="eyebrow">Prijava</div>
          <h1 className="display mt-4 text-[44px] leading-[1.02] md:text-[58px]">Uđi i radi sa <em className="italic text-forest">pravim</em> podacima.</h1>
          <p className="mt-6 max-w-md text-[16px] leading-relaxed text-stoneink">Interna testna prijava otvara cijelu aplikaciju kao za prijavljenog korisnika: tvoj profil, tvoj paket i podaci koji ostaju nakon osvježavanja.</p>
          <dl className="mt-10 max-w-md border-t border-line text-[13.5px]">
            {[["Paket", "Mijenjaš ga jednim klikom u Postavkama, bez plaćanja."], ["Podaci", "Spremaju se po profilu, u ovom pregledniku."], ["Odjava", "U izborniku ili u Postavkama. Podaci profila ostaju."]].map(([a, b]) => (
              <div key={a} className="flex gap-6 border-b border-line py-3"><dt className="w-20 shrink-0 font-semibold text-ink">{a}</dt><dd className="text-stoneink">{b}</dd></div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-7 lg:pl-6">
          <div className="card p-6 md:p-8">
            <Tabs value={tab} onChange={setTab} items={[{ id: "test", label: "Interna testna prijava" }, { id: "email", label: "Prijava e-mailom (produkcija)" }]} />
            {tab === "test" ? <TestLogin /> : <EmailLogin />}
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-muted">Interni testni pristup: sesija i podaci spremaju se samo u ovom pregledniku (localStorage) i ostaju nakon osvježavanja, sve do odjave ili brisanja podataka.</p>
        </div>
      </main>
    </div>
  );
}
