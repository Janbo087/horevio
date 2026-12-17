export const config = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? "",
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? "",
};
export const supabaseConfigured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
