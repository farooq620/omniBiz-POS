import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import { useAuth } from "../../context/AuthContext";
import { useOffline } from "../../context/OfflineContext";
import { listQueued, removeQueued, retryQueued } from "../../lib/offlineDb";
import { formatMoney } from "../../lib/currency";

export default function PendingSales() {
  const { business } = useAuth();
  const { pending, failed, online, syncing, syncNow, refreshCount } = useOffline();
  const currency = business?.currency || "PKR";
  const [rows, setRows] = useState([]);

  async function load() {
    setRows(await listQueued(business.id));
  }

  useEffect(() => {
    load();
  }, [pending, failed]);

  async function retry(r) {
    await retryQueued(r.clientRef);
    await refreshCount();
    syncNow();
  }

  async function discard(r) {
    if (!window.confirm("Discard this sale? It was never saved on the server and will be lost.")) return;
    await removeQueued(r.clientRef);
    await refreshCount();
  }

  const columns = [
    { key: "createdAt", label: "Made at", render: (r) => new Date(r.createdAt).toLocaleString() },
    { key: "customer", label: "Customer", render: (r) => r.summary?.customerName || "Walk-in" },
    { key: "items", label: "Items", align: "right", render: (r) => r.summary?.itemCount ?? "—" },
    { key: "total", label: "Total", align: "right", render: (r) => formatMoney(r.summary?.total, currency) },
    {
      key: "status", label: "Status",
      render: (r) =>
        r.status === "failed" ? (
          <div>
            <Badge tone="danger">failed</Badge>
            <div className="text-xs text-status-danger mt-1 max-w-[220px]">{r.error}</div>
          </div>
        ) : (
          <Badge tone="warning">waiting to sync</Badge>
        ),
    },
    {
      key: "actions", label: "", align: "right",
      render: (r) =>
        r.status === "failed" ? (
          <div className="flex gap-2 justify-end">
            <Button size="sm" variant="outline" onClick={() => retry(r)}>Retry</Button>
            <Button size="sm" variant="danger" onClick={() => discard(r)}>Discard</Button>
          </div>
        ) : null,
    },
  ];

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="font-display font-bold text-xl text-ink">Unsynced Sales</h1>
        <Button onClick={syncNow} disabled={syncing || pending === 0}>
          {syncing ? "Syncing…" : "Sync now"}
        </Button>
      </div>

      <Alert tone="info">
        These sales were made without a connection and are saved only on this device. They are sent to the server
        automatically when the connection is back. Do not clear browser data until this list is empty.
      </Alert>

      <Card className="mt-3">
        <Table columns={columns} rows={rows} keyField="clientRef" emptyMessage="Everything is synced." />
      </Card>
    </DashboardLayout>
  );
}