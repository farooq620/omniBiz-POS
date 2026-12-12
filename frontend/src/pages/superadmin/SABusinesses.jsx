import { useEffect, useState } from "react";
import SuperAdminLayout from "../../components/layout/SuperAdminLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import { superAdminApi } from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function SABusinesses() {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [search, setSearch] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmName, setConfirmName] = useState("");
  const [deleting, setDeleting] = useState(false);

  function load() {
    setLoading(true);
    superAdminApi
      .get(ENDPOINTS.saBusinesses, { params: search.trim() ? { search: search.trim() } : {} })
      .then((res) => setBusinesses(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load businesses.")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search]);

  async function toggleSuspend(biz) {
    const url = biz.status === "suspended" ? ENDPOINTS.saBusinessUnsuspend(biz.id) : ENDPOINTS.saBusinessSuspend(biz.id);
    try {
      await superAdminApi.patch(url);
      load();
    } catch (err) {
      setListError(getErrorMessage(err));
    }
  }

  async function hardDelete() {
    setDeleting(true);
    try {
      await superAdminApi.delete(ENDPOINTS.saBusinessHardDelete(deleteTarget.id), { data: { confirmName } });
      setDeleteTarget(null);
      setConfirmName("");
      load();
    } catch (err) {
      setListError(getErrorMessage(err, "Could not delete this business."));
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    { key: "name", label: "Business" },
    { key: "category", label: "Category", render: (r) => <span className="text-xs font-mono">{r.category}</span> },
    { key: "owner", label: "Owner", render: (r) => r.users?.find((u) => u.role === "owner")?.name || "—" },
    { key: "plan", label: "Plan", render: (r) => <span className="font-mono text-xs uppercase">{r.subscriptionPlan}</span> },
    { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "active" ? "success" : "danger"}>{r.status}</Badge> },
    {
      key: "actions", label: "", align: "right",
      render: (r) => (
        <div className="flex gap-2 justify-end">
          <Button size="sm" variant={r.status === "suspended" ? "primary" : "outline"} onClick={() => toggleSuspend(r)}>
            {r.status === "suspended" ? "Unsuspend" : "Suspend"}
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteTarget(r)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="font-display font-bold text-xl text-ink">Businesses</h1>
        <input
          className="px-3 py-2 rounded-lg border border-outline text-sm w-64"
          placeholder="Search business name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Alert tone="error">{listError}</Alert>

      <Card className="mt-3">
        <Table columns={columns} rows={businesses} loading={loading} emptyMessage="No businesses registered yet." />
      </Card>

      <Modal
        open={!!deleteTarget}
        onClose={() => { setDeleteTarget(null); setConfirmName(""); }}
        title="Permanently delete business"
        footer={
          <>
            <Button variant="outline" onClick={() => { setDeleteTarget(null); setConfirmName(""); }}>Cancel</Button>
            <Button variant="danger" onClick={hardDelete} disabled={confirmName !== deleteTarget?.name || deleting}>
              {deleting ? "Deleting…" : "Delete Forever"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-on-surface-variant mb-3">
          This permanently deletes <strong>{deleteTarget?.name}</strong> and all its products, sales, customers and
          staff. This cannot be undone. Type the business name to confirm.
        </p>
        <input
          className="w-full px-3 py-2 rounded-lg border border-outline text-sm"
          placeholder={deleteTarget?.name}
          value={confirmName}
          onChange={(e) => setConfirmName(e.target.value)}
        />
      </Modal>
    </SuperAdminLayout>
  );
}