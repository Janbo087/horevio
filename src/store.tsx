import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppState, Outlet } from "./lib/types";
import { dataStore } from "./services/storage";
import { emptyState, sampleState } from "./lib/sample";
import { priceMap, type PriceMap } from "./lib/calc";

interface Ctx {
  state: AppState;
  update: (fn: (s: AppState) => AppState) => void;
  replace: (s: AppState) => void;
  prices: PriceMap;
  outlet: Outlet | "all";
  setOutlet: (o: Outlet | "all") => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => dataStore.load() ?? sampleState());
  const [outlet, setOutlet] = useState<Outlet | "all">("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => dataStore.save(state), [state]);
  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);
  const prices = useMemo(() => priceMap(state.ingredients), [state.ingredients]);

  const value = useMemo<Ctx>(
    () => ({ state, update, replace: setState, prices, outlet, setOutlet, toast: setToastMsg, toastMsg }),
    [state, update, prices, outlet, toastMsg],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore izvan StoreProvidera");
  return c;
}

export { emptyState, sampleState };
