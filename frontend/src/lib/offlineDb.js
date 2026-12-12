import { openDB } from "idb";

let dbPromise;
function getDb() {
  if (!dbPromise) {
    dbPromise = openDB("omnibiz-offline", 2, {
      upgrade(db, oldVersion, newVersion, transaction) {
        if (!db.objectStoreNames.contains("pendingSales")) {
          const store = db.createObjectStore("pendingSales", { keyPath: "clientRef" });
          store.createIndex("businessId", "businessId");
        } else {
          const store = transaction.objectStore("pendingSales");
          if (!store.indexNames.contains("businessId")) {
            store.createIndex("businessId", "businessId");
          }
        }
        if (!db.objectStoreNames.contains("products")) {
          db.createObjectStore("products", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("overview")) {
          db.createObjectStore("overview", { keyPath: "businessId" });
        }
      },
      blocked() {
        console.warn("Close other OmniBiz tabs so the offline database can update.");
      },
    }).catch((err) => {
      dbPromise = undefined; // agle call par dobara koshish ho
      throw err;
    });
  }
  return dbPromise;
}
// Har sale ki apni unique ID. Server isi se pehchanta hai ke ye sale pehle aa chuki hai ya nahi.
export function newClientRef() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
}

/* ---------- Product cache (offline scan/search ke liye) ---------- */

export async function saveProducts(businessId, products) {
  const db = await getDb();
  const tx = db.transaction("products", "readwrite");
  const cached = await tx.store.getAll();
  await Promise.all([
    ...cached.filter((p) => p.businessId === businessId).map((p) => tx.store.delete(p.id)),
    ...products.map((p) => tx.store.put({ ...p, businessId })),
    tx.done,
  ]);
}

export async function findCachedByBarcode(businessId, barcode) {
  const db = await getDb();
  const all = await db.getAll("products");
  const normalized = String(barcode).trim().toLowerCase();
  return all.find((p) =>
    p.businessId === businessId &&
    (String(p.barcode || "").trim().toLowerCase() === normalized ||
      String(p.sku || "").trim().toLowerCase() === normalized)
  ) || null;
}

export async function searchCachedProducts(businessId, text) {
  const db = await getDb();
  const all = await db.getAll("products");
  const q = text.toLowerCase();
  return all
    .filter((p) =>
      p.businessId === businessId &&
      (
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.barcode?.toLowerCase().includes(q)
      )
    )
    .slice(0, 20);
}

export async function saveCachedOverview(businessId, date, stats) {
  const db = await getDb();
  await db.put("overview", { businessId, date, stats });
}

export async function getCachedOverview(businessId, date) {
  const db = await getDb();
  const cached = await db.get("overview", businessId);
  return cached?.date === date ? cached.stats : null;
}

// Offline sale ke baad device par stock bhi kam dikhao, taake dobara zyada na bik jaye
export async function adjustCachedStock(productId, delta) {
  const db = await getDb();
  const p = await db.get("products", productId);
  if (p) await db.put("products", { ...p, stockQty: Math.max(0, p.stockQty + delta) });
}

export async function clearProductCache() {
  const db = await getDb();
  await db.clear("products");
}

/* ---------- Pending sales queue ---------- */

export async function queueSale({ clientRef, businessId, payload, summary }) {
  const db = await getDb();
  await db.put("pendingSales", {
    clientRef,
    businessId,
    payload,
    summary,
    status: "pending", // pending | failed
    error: null,
    createdAt: new Date().toISOString(),
  });
}

export async function listQueued(businessId) {
  const db = await getDb();
  const all = await db.getAllFromIndex("pendingSales", "businessId", businessId);
  return all.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function countPending(businessId) {
  return (await listQueued(businessId)).filter((i) => i.status === "pending").length;
}

export async function countFailed(businessId) {
  return (await listQueued(businessId)).filter((i) => i.status === "failed").length;
}

export async function removeQueued(clientRef) {
  const db = await getDb();
  await db.delete("pendingSales", clientRef);
}

export async function markFailed(clientRef, message) {
  const db = await getDb();
  const item = await db.get("pendingSales", clientRef);
  if (item) await db.put("pendingSales", { ...item, status: "failed", error: message });
}

export async function retryQueued(clientRef) {
  const db = await getDb();
  const item = await db.get("pendingSales", clientRef);
  if (item) await db.put("pendingSales", { ...item, status: "pending", error: null });
}