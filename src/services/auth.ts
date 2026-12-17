import type { SupabaseClient, User } from "@supabase/supabase-js";
import { withBase } from "../router";
import { config, supabaseConfigured } from "./config";

let client: Promise<SupabaseClient> | null = null;

/** Supabase klijent se učitava tek kad je konfiguriran (manji početni paket). */
export function getSupabase(): Promise<SupabaseClient> | null {
  if (!supabaseConfigured) return null;
  client ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(config.supabaseUrl, config.supabaseAnonKey));
  return client;
}

export async function currentUser(): Promise<User | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await (await sb).auth.getUser();
  return data.user ?? null;
}

export async function signIn(email: string, password: string) {
  const sb = getSupabase();
  if (!sb) throw new Error("Prijava e-mailom trenutačno je u pripremi za javno pokretanje.");
  const { data, error } = await (await sb).auth.signInWithPassword({ email, password });
  if (error) throw new Error(translate(error.message));
  return data.user;
}

export async function signUp(email: string, password: string, businessName: string) {
  const sb = getSupabase();
  if (!sb) throw new Error("Registracija trenutačno je u pripremi za javno pokretanje.");
  const { data, error } = await (await sb).auth.signUp({
    email,
    password,
    options: { data: { business_name: businessName }, emailRedirectTo: location.origin + withBase("/app") },
  });
  if (error) throw new Error(translate(error.message));
  return { user: data.user, needsConfirmation: !data.session };
}

/** Prijava poveznicom poslanom e-mailom (Supabase magic link). */
export async function magicLink(email: string) {
  const sb = getSupabase();
  if (!sb) throw new Error("Prijava e-mailom trenutačno je u pripremi za javno pokretanje.");
  const { error } = await (await sb).auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + withBase("/app") } });
  if (error) throw new Error(translate(error.message));
}

export async function signOut() {
  const sb = getSupabase();
  if (sb) await (await sb).auth.signOut();
}

export async function accessToken(): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await (await sb).auth.getSession();
  return data.session?.access_token ?? null;
}

function translate(msg: string) {
  if (/invalid login/i.test(msg)) return "Pogrešan e-mail ili lozinka.";
  if (/already registered/i.test(msg)) return "Taj e-mail je već registriran.";
  if (/password/i.test(msg)) return "Lozinka mora imati barem 8 znakova.";
  return "Prijava trenutačno nije uspjela. Pokušaj ponovno kasnije.";
}
