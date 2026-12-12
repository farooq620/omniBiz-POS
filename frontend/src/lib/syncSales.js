import api from "../api/client";
import { ENDPOINTS } from "../api/endpoints";
import { getErrorMessage } from "./errors";
import { listQueued, removeQueued, markFailed } from "./offlineDb";

// Queue ki sales ko order mein server par bhejta hai.
// - Network/server masla: wahin ruk jata hai, queue mein rehti hain, baad mein dobara koshish.
// - Server ne saaf mana kiya (jaise stock kam): "failed" mark hoti hai, user ko Pending Sales page par dikhti hai.
export async function syncPendingSales(businessId) {
  const items = (await listQueued(businessId)).filter((i) => i.status === "pending");
  let synced = 0;
  let failed = 0;

  for (const item of items) {
    try {
      await api.post(ENDPOINTS.sales, { ...item.payload, clientRef: item.clientRef });
      await removeQueued(item.clientRef);
      synced++;
    } catch (err) {
      const status = err.response?.status;
      const temporary = !err.response || status >= 500 || status === 401 || status === 403 || status === 429;
      if (temporary) break;
      await markFailed(item.clientRef, getErrorMessage(err, "Server rejected this sale."));
      failed++;
    }
  }
  return { synced, failed };
}