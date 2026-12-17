import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { AppState, Outlet, OutletConfig, WorkspaceKind } from "./lib/types";
import { dataStore } from "./services/storage";
import { emptyState } from "./lib/state";
import { restoranDemo } from "./demo/restoran";
import { hotelDemo } from "./demo/hotel";
import { priceMap, type PriceMap } from "./lib/calc";
import { currentUser, getSupabase } from "./services/auth";
import { pushSnapshot } from "./services/sync";
import { endSession, readSession, startSession, updateSessionPlan, type TestProfile, type TestSeed, type TestSession } from "./services/testAuth";

export type TourStep = 1 | 2 | 3 | 4;
export interface TourRequest { step: TourStep; nonce: number }

interface Ctx {
  state: AppState;
  update: (fn: (s: AppState) => AppState) => void;
  replace: (s: AppState) => void;
  prices: PriceMap;
  outlet: Outlet | "all";
  setOutlet: (o: Outlet | "all") => void;
  outlets: OutletConfig[];
  outletLabel: (o: Outlet) => string;
  isDemo: boolean;
  switchWorkspace: (k: WorkspaceKind) => void;
  leaveDemo: () => void;
  tour: TourRequest | null;
  requestTour: (step: TourStep) => void;
  clearTour: () => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
  userEmail: string | null;
  setUserEmail: (e: string | null) => void;
  lastSync: string | null;
  syncError: string | null;
  testSession: TestSession | null;
  loginTest: (p: TestProfile, seed: TestSeed) => void;
  logoutTest: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export const freshWorkspace = (k: WorkspaceKind): AppState =>
  k === "demo-restoran" ? restoranDemo() : k === "demo-hotel" ? hotelDemo() : dataStore.load("own") ?? emptyState();

function initial(): AppState {
  const active = dataStore.getActive() ?? "own";
  if (active === "own") return dataStore.load("own") ?? emptyState();
  return dataStore.load(active) ?? freshWorkspace(active);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initial);
  const [outlet, setOutlet] = useState<Outlet | "all">("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [tour, setTour] = useState<TourRequest | null>(null);
  const [testSession, setTestSession] = useState<TestSession | null>(() => readSession());
  const [userEmail, setUserEmail] = useState<string | null>(() => readSession()?.email ?? null);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    dataStore.save(state);
    dataStore.setActive(state.kind);
  }, [state]);

  // Automatska sinkronizacija vlastitih podataka u oblak kad je korisnik prijavljen.
  useEffect(() => {
    if (state.kind !== "own" || !userEmail || testSession) return;
    clearTimeout(syncTimer.current);
    syncTimer.current = window.setTimeout(() => {
      pushSnapshot(state)
        .then((at) => {
          setLastSync(at);
          setSyncError(null);
        })
        .catch((e: Error) => setSyncError(e.message));
    }, 2500);
    return () => clearTimeout(syncTimer.current);
  }, [state, userEmail, testSession]);

  // Paket u testnoj sesiji prati paket u podacima profila.
  useEffect(() => {
    if (!testSession || state.kind !== "own" || testSession.plan === state.settings.plan) return;
    const next = updateSessionPlan(state.settings.plan);
    if (next) setTestSession(next);
  }, [state.kind, state.settings.plan, testSession]);

  useEffect(() => {
    if (!getSupabase() || readSession()) return;
    currentUser().then((u) => setUserEmail(u?.email ?? null)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const outlets = useMemo(() => state.settings.outlets.filter((o) => o.enabled), [state.settings.outlets]);
  useEffect(() => {
    if (outlet !== "all" && !outlets.some((o) => o.id === outlet)) setOutlet("all");
  }, [outlets, outlet]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);
  const prices = useMemo(() => priceMap(state.ingredients), [state.ingredients]);

  const switchWorkspace = useCallback((k: WorkspaceKind) => {
    setState(freshWorkspace(k));
    setOutlet("all");
    setTour(null);
  }, []);
  const leaveDemo = useCallback(() => {
    dataStore.clear("demo-restoran");
    dataStore.clear("demo-hotel");
    setState(dataStore.load("own") ?? emptyState());
    setOutlet("all");
    setTour(null);
  }, []);

  const loginTest = useCallback((p: TestProfile, seed: TestSeed) => {
    const session = startSession(p);
    dataStore.clear("demo-restoran");
    let s = dataStore.load("own");
    if (!s) {
      const base = seed === "primjer" && p.dataset ? freshWorkspace(p.dataset) : emptyState();
      s = { ...base, kind: "own", settings: { ...base.settings, plan: p.plan, businessName: base.settings.businessName || p.name } };
    }
    dataStore.save(s);
    dataStore.setActive("own");
    setTestSession({ ...session, plan: s.settings.plan });
    setUserEmail(p.email);
    setState(s);
    setOutlet("all");
    setTour(null);
  }, []);
  const logoutTest = useCallback(() => {
    endSession();
    setTestSession(null);
    setUserEmail(null);
    dataStore.setActive("own");
    setState(dataStore.load("own") ?? emptyState());
    setOutlet("all");
    setTour(null);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      state,
      update,
      replace: setState,
      prices,
      outlet,
      setOutlet,
      outlets,
      outletLabel: (o: Outlet) => state.settings.outlets.find((x) => x.id === o)?.label ?? o,
      isDemo: state.kind !== "own",
      switchWorkspace,
      leaveDemo,
      tour,
      requestTour: (step: TourStep) => setTour({ step, nonce: Date.now() }),
      clearTour: () => setTour(null),
      toast: setToastMsg,
      toastMsg,
      userEmail,
      setUserEmail,
      lastSync,
      syncError,
      testSession,
      loginTest,
      logoutTest,
    }),
    [state, update, prices, outlet, outlets, switchWorkspace, leaveDemo, tour, toastMsg, userEmail, lastSync, syncError, testSession, loginTest, logoutTest],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore izvan StoreProvidera");
  return c;
}
