import { useEffect, useState } from "react";
import SuperAdminLayout from "../../components/layout/SuperAdminLayout";
import Card from "../../components/ui/Card";
import Alert from "../../components/ui/Alert";
import { superAdminApi } from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

function StatCard({ label, value, tone = "text-ink" }) {
  return (
    <Card className="p-5">
      <div className="text-xs text-on-surface-variant mb-1">{label}</div>
      <div className={`font-display font-bold text-2xl ${tone}`}>{value}</div>
    </Card>
  );
}

export default function SADashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    superAdminApi
      .get(ENDPOINTS.saDashboard)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(getErrorMessage(err, "Could not load the dashboard.")));
  }, []);

  return (
    <SuperAdminLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">Platform Overview</h1>
      <Alert tone="error">{error}</Alert>

      {data && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Businesses" value={data.totalBusinesses} />
          <StatCard label="Active" value={data.activeBusinesses} tone="text-status-success" />
          <StatCard label="Suspended" value={data.suspendedBusinesses} tone="text-status-danger" />
          <StatCard label="Total Users" value={data.totalUsers} />
          <StatCard label="Currently Online" value={data.currentlyOnline} tone="text-status-success" />
          <StatCard label="New Today" value={data.newRegistrationsToday} />
          <StatCard label="New This Week" value={data.newRegistrationsThisWeek} />
        </div>
      )}
    </SuperAdminLayout>
  );
}