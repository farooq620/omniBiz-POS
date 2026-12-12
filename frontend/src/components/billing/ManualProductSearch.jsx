import { useEffect, useState } from "react";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { formatMoney } from "../../lib/currency";
import { searchCachedProducts } from "../../lib/offlineDb";
import { useAuth } from "../../context/AuthContext";
import { useOffline } from "../../context/OfflineContext";

export default function ManualProductSearch({ currency, onAdd }) {
  const { business } = useAuth();
  const { online } = useOffline();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const search = query.trim();
    if (search.length < 2 || !business?.id) {
      setResults([]);
      setMessage("");
      return;
    }

    let cancelled = false;
    let timer;
    let controller;

    async function findProducts() {
      let cached = [];
      try {
        cached = await searchCachedProducts(business.id, search);
        if (cancelled) return;
        setResults(cached);
      } catch (err) {
        console.error("Could not search saved products:", err);
        if (cancelled) return;
        setMessage("Saved product search is unavailable.");
      }

      if (!online || !navigator.onLine) {
        if (!cancelled) {
          setMessage(cached.length ? "Offline — showing saved products." : "No saved product matches.");
        }
        return;
      }

      timer = setTimeout(async () => {
        controller = new AbortController();
        try {
          const res = await api.get(ENDPOINTS.products, {
            params: { search },
            signal: controller.signal,
          });
          if (!cancelled) {
            setResults(res.data.data);
            setMessage("");
          }
        } catch (err) {
          if (cancelled || err.code === "ERR_CANCELED") return;
          setMessage(
            cached.length
              ? "Showing saved products; the server search is unavailable."
              : "Server search is unavailable and no saved products match."
          );
        }
      }, 250);
    }

    findProducts();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller?.abort();
    };
  }, [query, business?.id, online]);

  function pick(product) {
    onAdd(product);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  async function submitSearch() {
    const search = query.trim();
    if (!search) return;
    const normalizedSearch = search.toLowerCase();

    const cachedMatch = results.find((p) =>
      p.name?.toLowerCase().includes(normalizedSearch) ||
      String(p.sku || "").toLowerCase() === normalizedSearch ||
      String(p.barcode || "").toLowerCase() === normalizedSearch
    );
    if (cachedMatch) {
      pick(cachedMatch);
      return;
    }

    if (results[0]) {
      pick(results[0]);
      return;
    }

    try {
      const cached = await searchCachedProducts(business.id, search);
      if (cached[0]) {
        pick(cached[0]);
        return;
      }
    } catch (err) {
      console.error("Could not search saved products:", err);
    }

    if (!online) {
      setMessage("No saved product matches.");
      setOpen(true);
      return;
    }
    if (!navigator.onLine) {
      setMessage("No saved product matches.");
      setOpen(true);
      return;
    }

    try {
      const res = await api.get(ENDPOINTS.products, { params: { search } });
      if (res.data.data[0]) pick(res.data.data[0]);
      else setMessage("No product matches.");
    } catch (err) {
      setMessage("Server search is unavailable.");
    }
  }

  return (
    <div className="relative">
      <input
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submitSearch(); } }}
        placeholder="Or search by product name, then press Enter…"
        className="w-full px-3 py-2.5 rounded-lg border border-outline text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
      />
      {open && query.trim().length >= 2 && (results.length > 0 || message) && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-outline rounded-lg shadow-raised max-h-64 overflow-y-auto">
          {results.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => pick(p)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-surface-subtle border-b border-outline last:border-0"
            >
              <span className="text-ink">{p.name}</span>
              <span className="font-mono text-on-surface-variant">
                {formatMoney(p.sellingPrice, currency)} · {p.stockQty} left
              </span>
            </button>
          ))}
          {message && <div className="px-3 py-2 text-xs text-on-surface-variant">{message}</div>}
        </div>
      )}
    </div>
  );
}