import { useEffect, useState } from "react";
import SuperAdminLayout from "../../components/layout/SuperAdminLayout";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";
import { superAdminApi } from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function SAReports() {
  const [sales, setSales] = useState(null);
  const [categoryWise, setCategoryWise] = useState([]);
  const [growth, setGrowth] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    superAdminApi.get(ENDPOINTS.saPlatformSales).then((res) => setSales(res.data.data)).catch((err) => setError(getErrorMessage(err)));
    superAdminApi.get(ENDPOINTS.saCategoryWise).then((res) => setCategoryWise(res.data.data)).catch(() => {});
    superAdminApi.get(ENDPOINTS.saGrowth, { params: { days: 30 } }).then((res) => setGrowth(res.data.data)).catch(() => {});
  }, []);

  const growthTotal = Object.values(growth).reduce((a, b) => a + b, 0);

  return (
    <SuperAdminLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">Platform Reports</h1>
      <Alert tone="error">{error}</Alert>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="p-5">
          <div className="text-xs text-on-surface-variant mb-1">Total Platform Revenue</div>
          <div className="font-display font-bold text-2xl text-primary">Rs. {sales?.totalPlatformRevenue?.toLocaleString() || 0}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-on-surface-variant mb-1">Total Sales (All Businesses)</div>
          <div className="font-display font-bold text-2xl text-ink">{sales?.totalPlatformSales || 0}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-on-surface-variant mb-1">New Signups (30 days)</div>
          <div className="font-display font-bold text-2xl text-ink">{growthTotal}</div>
        </Card>
      </div>

      <Card className="p-5 mb-6">
        <h3 className="font-display font-semibold text-sm text-ink mb-4">Businesses by Category</h3>
        <div className="space-y-2">
          {categoryWise.map((c) => (
            <div key={c.category} className="flex items-center justify-between text-sm">
              <span className="text-on-surface-variant">{c.category}</span>
              <span className="font-mono font-semibold text-ink">{c._count.category}</span>
            </div>
          ))}
          {categoryWise.length === 0 && <div className="text-sm text-on-surface-variant">No data yet.</div>}
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display font-semibold text-sm text-ink mb-4">Signups — Last 30 Days</h3>
        <div className="space-y-1.5 max-h-64 overflow-y-auto">
          {Object.entries(growth).sort().map(([date, count]) => (
            <div key={date} className="flex items-center justify-between text-sm">
              <span className="font-mono text-on-surface-variant">{date}</span>
              <span className="font-semibold text-ink">{count}</span>
            </div>
          ))}
          {Object.keys(growth).length === 0 && <div className="text-sm text-on-surface-variant">No signups in this period.</div>}
        </div>
      </Card>
    </SuperAdminLayout>
  );
}