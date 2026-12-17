import { LogIn, UserPlus } from "lucide-react";
import { withBase } from "../router";
import { useState } from "react";
import { useStore } from "../store";
import { supabaseConfigured } from "../services/config";
import { signIn, signUp } from "../services/auth";
import { pullSnapshot } from "../services/sync";
import { Field, Modal } from "./ui";

export function AuthModal({ onClose, initial = "login" }: { onClose: () => void; initial?: "login" | "signup" }) {
  const { setUserEmail, toast, state, replace } = useStore();
  const [mode, setMode] = useState(initial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [business, setBusiness] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") {
        const u = await signIn(email.trim(), password);
        setUserEmail(u?.email ?? email.trim());
        const remote = await pullSnapshot().catch(() => null);
        if (remote && state.kind === "own" && (remote.ingredients.length || remote.dishes.length)) {
          if (confirm("U oblaku postoje spremljeni podaci. Učitati ih na ovaj uređaj?")) replace(remote);
        }
        toast("Prijavljeni ste.");
        onClose();
      } else {
        const r = await signUp(email.trim(), password, business.trim());
        if (r.needsConfirmation) setInfo("Poslali smo poveznicu za potvrdu na " + email.trim() + ". Nakon potvrde se prijavite.");
        else {
          setUserEmail(r.user?.email ?? email.trim());
          toast("Račun je otvoren.");
          onClose();
        }
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!supabaseConfigured) {
    return (
      <Modal open onClose={onClose} title="Prijava i registracija" footer={<button className="btn-primary" onClick={onClose}>Nastavi lokalno</button>}>
        <div className="space-y-3 text-sm text-slate-600">
          <p><b className="text-ink">Lokalni način rada.</b> Na ovoj instalaciji korisnički računi još nisu uključeni, pa se podaci spremaju samo u ovom pregledniku.</p>
          <p>Za prijavu i sinkronizaciju na više uređaja administrator postavlja <code className="rounded bg-slate-100 px-1">VITE_SUPABASE_URL</code> i <code className="rounded bg-slate-100 px-1">VITE_SUPABASE_ANON_KEY</code> (upute u README-u).</p>
          <p>Do tada redovito preuzimajte JSON sigurnosnu kopiju u Postavkama.</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} title={mode === "login" ? "Prijava" : "Besplatna registracija"} footer={<>
      <button className="btn-ghost" onClick={() => setMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? "Nemam račun" : "Već imam račun"}</button>
      <button className="btn-primary" disabled={busy || !email.includes("@") || password.length < 8 || (mode === "signup" && !consent)} onClick={submit}>{mode === "login" ? <><LogIn size={16} /> Prijava</> : <><UserPlus size={16} /> Otvori račun</>}</button>
    </>}>
      <div className="space-y-3">
        {mode === "signup" && <Field label="Naziv objekta"><input className="input" value={business} onChange={(e) => setBusiness(e.target.value)} /></Field>}
        <Field label="E-mail"><input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Lozinka (najmanje 8 znakova)"><input className="input" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} /></Field>
        {mode === "signup" && (
          <label className="flex items-start gap-2 text-sm text-slate-600"><input type="checkbox" className="mt-1 accent-[#0B3B3C]" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> <span>Prihvaćam <a href={withBase("/uvjeti")} target="_blank" className="font-medium text-teal-deep underline">Uvjete korištenja</a> i <a href={withBase("/privatnost")} target="_blank" className="font-medium text-teal-deep underline">Politiku privatnosti</a>.</span></label>
        )}
        {error && <div className="rounded-lg border border-line bg-paper px-3 py-2 text-sm text-terra [border-left:2px_solid_#9F2D25]" role="alert">{error}</div>}
        {info && <div className="rounded-lg border border-line bg-paper px-3 py-2 text-sm text-positive [border-left:2px_solid_#246A47]">{info}</div>}
      </div>
    </Modal>
  );
}
