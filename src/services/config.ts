export const config = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? "",
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? "",
};
export const supabaseConfigured = Boolean(config.supabaseUrl && config.supabaseAnonKey);

/**
 * Na statičkom hostingu bez serverskih funkcija (GitHub Pages) /api/* ne postoji,
 * pa se status ne provjerava i nema 404 zahtjeva u konzoli.
 */
export const hasServerFunctions = !(typeof location !== "undefined" && location.hostname.endsWith("github.io"));
