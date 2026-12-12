import { useEffect, useState } from "react";
import SuperAdminLayout from "../../components/layout/SuperAdminLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Alert from "../../components/ui/Alert";
import { superAdminApi } from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function SAAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    superAdminApi
      .get(ENDPOINTS.saAuditLogs)
      .then((res) => setLogs(res.data.data))
      .catch((err) => setError(getErrorMessage(err, "Could not load audit logs.")))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: "action", label: "Action", render: (r) => <span className="font-mono text-xs font-semibold text-primary">{r.action}</span> },
    { key: "targetType", label: "Target" },
    { key: "details", label: "Details" },
    { key: "by", label: "By", render: (r) => r.superAdmin?.name },
    { key: "createdAt", label: "When", render: (r) => new Date(r.createdAt).toLocaleString() },
  ];

  return (
    <SuperAdminLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">Audit Logs</h1>
      <Alert tone="error">{error}</Alert>
      <Card className="mt-3">
        <Table columns={columns} rows={logs} loading={loading} emptyMessage="No admin actions recorded yet." />
      </Card>
    </SuperAdminLayout>
  );
}