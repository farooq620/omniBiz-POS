import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { countPending, countFailed } from "../lib/offlineDb";
import { syncPendingSales } from "../lib/syncSales";

const OfflineContext = createContext(null);

export function OfflineProvider({ children }) {
  const { business } = useAuth();
  const businessId = business?.id;

  const [online, setOnline] = useState(navigator.onLine);
  const [pending, setPending] = useState(0);
  const [failed, setFailed] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const syncingRef = useRef(false);

  const refreshCount = useCallback(async () => {
    if (!businessId) {
      setPending(0);
      setFailed(0);
      return;
    }
    setPending(await countPending(businessId));
    setFailed(await countFailed(businessId));
  }, [businessId]);

  const syncNow = useCallback(async () => {
    if (!businessId || syncingRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    try {
      const result = await syncPendingSales(businessId);
      if (result.synced || result.failed) {
        setLastResult(result);
        setTimeout(() => setLastResult(null), 6000);
      }
    } finally {
      syncingRef.current = false;
      setSyncing(false);
      await refreshCount();
    }
  }, [businessId, refreshCount]);

  useEffect(() => {
    refreshCount();
  }, [refreshCount]);

  useEffect(() => {
    const goOnline = () => {
      setOnline(true);
      void syncNow();
    };
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [syncNow]);

  // App khulte hi, phir har 45 second. "online" event aksar server ready hone se pehle aa jata hai.
  useEffect(() => {
    if (!businessId) return;
    syncNow();
    const t = setInterval(() => {
      if (navigator.onLine) syncNow();
    }, 45000);
    return () => clearInterval(t);
  }, [businessId, syncNow]);

  return (
    <OfflineContext.Provider value={{ online, pending, failed, syncing, lastResult, syncNow, refreshCount }}>
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline() {
  return useContext(OfflineContext);
}