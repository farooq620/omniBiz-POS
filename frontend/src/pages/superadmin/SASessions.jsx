import { useEffect, useState } from "react";
import SuperAdminLayout from "../../components/layout/SuperAdminLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import { superAdminApi } from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function SASessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  function load() {
    setLoading(true);
    superAdminApi
      .get(ENDPOINTS.saSessions)
      .then((res) => setSessions(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load sessions.")))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function forceLogout(id) {
    try {
      await superAdminApi.post(ENDPOINTS.saForceLogout(id));
      load();
    } catch (err) {
      setListError(getErrorMessage(err));
    }
  }

  const columns = [
    { key: "user", label: "User", render: (r) => r.user?.name },
    { key: "email", label: "Email", render: (r) => r.user?.email },
    { key: "businessName", label: "Business" },
    { key: "device", label: "Device", render: (r) => <span className="font-mono text-xs truncate max-w-[220px] block">{r.device}</span> },
    { key: "ipAddress", label: "IP" },
    { key: "loginAt", label: "Login Time", render: (r) => new Date(r.loginAt).toLocaleString() },
    {
      key: "actions", label: "", align: "right",
      render: (r) => <Button size="sm" variant="danger" onClick={() => forceLogout(r.id)}>Force Logout</Button>,
    },
  ];

  return (
    <SuperAdminLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">Active Sessions ({sessions.length})</h1>
      <Alert tone="error">{listError}</Alert>
      <Card className="mt-3">
        <Table columns={columns} rows={sessions} loading={loading} emptyMessage="Nobody is currently logged in." />
      </Card>
    </SuperAdminLayout>
  );
}