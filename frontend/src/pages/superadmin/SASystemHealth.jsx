import { useEffect, useState } from "react";
import SuperAdminLayout from "../../components/layout/SuperAdminLayout";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";
import { superAdminApi } from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

export default function SASystemHealth() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    superAdminApi
      .get(ENDPOINTS.saSystemHealth)
      .then((res) => setHealth(res.data.data))
      .catch((err) => setError(getErrorMessage(err, "Could not load system health.")));
  }, []);

  const cards = health ? [
    { label: "Server Uptime", value: formatUptime(health.serverUptimeSeconds) },
    { label: "Database Size", value: health.databaseSize },
    { label: "Active Sessions", value: health.activeDbConnections },
    { label: "Businesses", value: health.rowCounts.businessCount },
    { label: "Users", value: health.rowCounts.userCount },
    { label: "Products", value: health.rowCounts.productCount },
    { label: "Sales", value: health.rowCounts.saleCount },
  ] : [];

  return (
    <SuperAdminLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">System Health</h1>
      <Alert tone="error">{error}</Alert>

      {health && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => (
            <Card key={c.label} className="p-5">
              <div className="text-xs text-on-surface-variant mb-1">{c.label}</div>
              <div className="font-display font-bold text-xl text-ink">{c.value}</div>
            </Card>
          ))}
        </div>
      )}
    </SuperAdminLayout>
  );
}