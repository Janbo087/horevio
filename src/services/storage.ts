import type { AppState } from "../lib/types";

/**
 * Granica pohrane. Danas: localStorage. Sutra: Supabase (auth + Postgres)
 * implementacijom istog sučelja, bez promjena u UI-ju.
 */
export interface DataStore {
  load(): AppState | null;
  save(state: AppState): void;
  clear(): void;
}

const KEY = "horevio:state:v1";

export class LocalDataStore implements DataStore {
  load(): AppState | null {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? validateState(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }
  save(state: AppState) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* puna pohrana ili privatni način rada */
    }
  }
  clear() {
    localStorage.removeItem(KEY);
  }
}

export function validateState(x: unknown): AppState {
  const s = x as AppState;
  if (!s || typeof s !== "object" || s.schema !== 1) throw new Error("Nepoznat format sigurnosne kopije.");
  for (const k of ["ingredients", "dishes", "waste"] as const) {
    if (!Array.isArray(s[k])) throw new Error(`Sigurnosna kopija nema polje "${k}".`);
  }
  if (!s.breakfast || !Array.isArray(s.breakfast.items)) throw new Error("Sigurnosna kopija nema podatke o doručku.");
  if (!s.settings) throw new Error("Sigurnosna kopija nema postavke.");
  return s;
}

export const dataStore: DataStore = new LocalDataStore();
