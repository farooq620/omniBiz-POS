import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";
import { useOffline } from "../../context/OfflineContext";
import { formatMoney } from "../../lib/currency";
import { getErrorMessage } from "../../lib/errors";
import { getCachedOverview, saveCachedOverview } from "../../lib/offlineDb";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function StatCard({ label, value, tone = "text-ink" }) {
  return (
    <Card className="p-5">
      <div className="text-xs text-on-surface-variant mb-1">{label}</div>
      <div className={`font-display font-bold text-xl ${tone}`}>{value}</div>
    </Card>
  );
}

export default function Overview() {
  const { user, business, can } = useAuth();
  const { online } = useOffline();
  const currency = business?.currency || "PKR";
  const canSeeReports = can("view_reports");

  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!canSeeReports || !business?.id) return;
    let cancelled = false;

    async function loadStats() {
      const date = todayKey();
      if (!online) {
        try {
          const cached = await getCachedOverview(business.id, date);
          if (!cancelled) {
            setStats(cached);
            setError(cached ? "Offline — showing today's saved overview." : "Offline — today's overview has not been saved on this device.");
          }
        } catch (err) {
          console.error("Could not load saved overview:", err);
          if (!cancelled) setError("Could not load the saved overview.");
        }
        return;
      }

      try {
        const fromDate = startOfToday();
        const [s, p, i] = await Promise.all([
          api.get(ENDPOINTS.reportSales, { params: { fromDate } }),
          api.get(ENDPOINTS.reportProfitLoss, { params: { fromDate } }),
          api.get(ENDPOINTS.reportInventory),
        ]);
        const snapshot = { sales: s.data.data, pl: p.data.data, inv: i.data.data };
        if (!cancelled) {
          setStats(snapshot);
          setError("");
        }
        saveCachedOverview(business.id, date, snapshot).catch((err) => {
          console.error("Could not save overview for offline use:", err);
        });
      } catch (err) {
        if (cancelled) return;
        if (!err.response) {
          try {
            const cached = await getCachedOverview(business.id, date);
            if (!cancelled) {
              setStats(cached);
              setError(cached ? "Server unavailable — showing today's saved overview." : getErrorMessage(err, "Could not load today's numbers."));
            }
          } catch (cacheError) {
            console.error("Could not load saved overview:", cacheError);
            if (!cancelled) setError(getErrorMessage(err, "Could not load today's numbers."));
          }
        } else {
          setError(getErrorMessage(err, "Could not load today's numbers."));
        }
      }
    }

    loadStats();

    return () => {
      cancelled = true;
    };
  }, [canSeeReports, business?.id, online]);

  const actions = [
    { to: "/app/billing", label: "New sale", permission: "create_sales", variant: "secondary" },
    { to: "/app/products", label: "Add product", permission: "manage_products", variant: "primary" },
    { to: "/app/customers", label: "Customers", permission: "manage_customers", variant: "outline" },
    { to: "/app/expenses", label: "Add expense", permission: "manage_expenses", variant: "outline" },
  ].filter((a) => can(a.permission));

  const firstName = user?.name?.split(" ")[0] || "";

  return (
    <DashboardLayout>
      <h1 className="font-display font-bold text-2xl text-ink mb-1">Welcome, {firstName}</h1>
      <p className="text-sm text-on-surface-variant mb-6">Here is how {business?.name} is doing today.</p>

      {actions.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          {actions.map((a) => (
            <Button key={a.to} as={Link} to={a.to} variant={a.variant}>{a.label}</Button>
          ))}
        </div>
      )}

      {canSeeReports && (
        <>
          <Alert tone={online ? "error" : "info"}>{error}</Alert>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
            <StatCard label="Today's sales" value={stats ? formatMoney(stats.sales.totalRevenue, currency) : "—"} />
            <StatCard label="Bills today" value={stats ? stats.sales.totalSales : "—"} />
            <StatCard
              label="Net profit today"
              value={stats ? formatMoney(stats.pl.netProfit, currency) : "—"}
              tone={stats && stats.pl.netProfit < 0 ? "text-status-danger" : "text-status-success"}
            />
            <StatCard
              label="Low stock items"
              value={stats ? stats.inv.lowStockCount : "—"}
              tone={stats && stats.inv.lowStockCount > 0 ? "text-status-warning" : "text-ink"}
            />
          </div>
        </>
      )}
    </DashboardLayout>
  );
}