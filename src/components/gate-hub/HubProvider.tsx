"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { GateStore, Pyq } from "@/lib/gate27/types";
import { emptyStore, loadStore, saveStore } from "@/lib/gate27/store";
import { mergeCustom } from "@/lib/gate27/pyqs";
import { todayLocal } from "@/lib/gate27/engine/dates";

interface HubCtx {
  store: GateStore;
  hydrated: boolean;
  warning: string | null;
  saveError: boolean;
  today: string;
  pyqs: Pyq[];
  update: (fn: (s: GateStore) => GateStore) => void;
  replace: (s: GateStore) => void;
}

const Ctx = createContext<HubCtx | null>(null);

export function HubProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<GateStore>(() => emptyStore());
  const [hydrated, setHydrated] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [today, setToday] = useState(() => todayLocal());
  const first = useRef(true);

  useEffect(() => {
    const { store: s, warning: w } = loadStore();
    setStore(s);
    setWarning(w);
    setHydrated(true);
    const t = setInterval(() => setToday(todayLocal()), 60_000);
    // Keep tabs in sync.
    const onStorage = (e: StorageEvent) => { if (e.key === "sf-gate-hub-v1") setStore(loadStore().store); };
    window.addEventListener("storage", onStorage);
    return () => { clearInterval(t); window.removeEventListener("storage", onStorage); };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (first.current) { first.current = false; return; } // don't re-save what we just loaded
    setSaveError(!saveStore(store));
  }, [store, hydrated]);

  const update = useCallback((fn: (s: GateStore) => GateStore) => setStore((s) => fn(s)), []);
  const replace = useCallback((s: GateStore) => setStore(s), []);
  const pyqs = useMemo(() => mergeCustom(store.customPyqs), [store.customPyqs]);

  const value = useMemo(() => ({ store, hydrated, warning, saveError, today, pyqs, update, replace }), [store, hydrated, warning, saveError, today, pyqs, update, replace]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHub(): HubCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useHub outside HubProvider");
  return c;
}
