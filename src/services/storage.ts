import type { AppState, WorkspaceKind } from "../lib/types";
import { normalizeState } from "../lib/state";
import { profileDataKey, readSession } from "./testAuth";

/**
 * Granica pohrane. Lokalno: localStorage, odvojeno za vlastite podatke i simulaciju.
 * U oblaku: services/sync.ts sprema isto stanje u Supabase (tablica workspace_snapshots).
 */
export interface DataStore {
  load(kind: WorkspaceKind): AppState | null;
  save(state: AppState): void;
  clear(kind: WorkspaceKind): void;
  getActive(): WorkspaceKind | null;
  setActive(kind: WorkspaceKind): void;
}

/** Vlastiti podaci: anonimno u pregledniku ili po profilu interne testne prijave. */
const ownKey = () => {
  const s = readSession();
  return s ? profileDataKey(s.profileId) : "horevio:own:v2";
};
const key = (k: WorkspaceKind) => (k === "own" ? ownKey() : "horevio:demo:v2");
const LEGACY = "horevio:state:v1";
const ACTIVE = "horevio:active";

export class LocalDataStore implements DataStore {
  load(kind: WorkspaceKind): AppState | null {
    try {
      const raw = localStorage.getItem(key(kind));
      if (raw) {
        const s = normalizeState(JSON.parse(raw));
        return s.kind === kind ? s : null;
      }
      if (kind === "own" && !readSession()) {
        const legacy = localStorage.getItem(LEGACY);
        if (legacy) {
          const parsed = JSON.parse(legacy);
          if (!parsed.isSample) return normalizeState(parsed, "own");
        }
      }
    } catch {
      /* oštećeni podaci: krećemo ispočetka */
    }
    return null;
  }
  save(state: AppState) {
    try {
      localStorage.setItem(key(state.kind), JSON.stringify(state));
    } catch {
      /* puna pohrana ili privatni način rada */
    }
  }
  clear(kind: WorkspaceKind) {
    localStorage.removeItem(key(kind));
  }
  getActive(): WorkspaceKind | null {
    const v = localStorage.getItem(ACTIVE);
    return v === "own" || v === "demo-restoran" || v === "demo-hotel" ? v : null;
  }
  setActive(kind: WorkspaceKind) {
    localStorage.setItem(ACTIVE, kind);
  }
}

export const dataStore: DataStore = new LocalDataStore();
