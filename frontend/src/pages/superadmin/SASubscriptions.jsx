import { useEffect, useState } from "react";
import SuperAdminLayout from "../../components/layout/SuperAdminLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import { Select } from "../../components/ui/Input";
import { superAdminApi } from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function SASubscriptions() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [revenue, setRevenue] = useState(null);

  const [editing, setEditing] = useState(null);
  const [plan, setPlan] = useState("trial");
  const [expiryDate, setExpiryDate] = useState("");
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    superAdminApi.get(ENDPOINTS.saSubscriptions).then((res) => setRows(res.data.data)).catch((err) => setListError(getErrorMessage(err))).finally(() => setLoading(false));
    superAdminApi.get(ENDPOINTS.saRevenue).then((res) => setRevenue(res.data.data)).catch(() => {});
  }

  useEffect(load, []);

  function openEdit(biz) {
    setEditing(biz);
    setPlan(biz.subscriptionPlan);
    setExpiryDate(biz.subscriptionExpiry ? biz.subscriptionExpiry.slice(0, 10) : "");
  }

  async function save() {
    setSaving(true);
    try {
      await superAdminApi.patch(ENDPOINTS.saSubscriptionById(editing.id), { plan, expiryDate: expiryDate || null });
      setEditing(null);
      load();
    } catch (err) {
      setListError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    { key: "name", label: "Business" },
    { key: "plan", label: "Plan", render: (r) => <span className="font-mono text-xs uppercase">{r.subscriptionPlan}</span> },
    { key: "price", label: "Price/mo", align: "right", render: (r) => `Rs. ${r.subscriptionPrice}` },
    { key: "expiry", label: "Expires", render: (r) => (r.subscriptionExpiry ? new Date(r.subscriptionExpiry).toLocaleDateString() : "—") },
    { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "active" ? "success" : "danger"}>{r.status}</Badge> },
    { key: "actions", label: "", align: "right", render: (r) => <Button size="sm" variant="outline" onClick={() => openEdit(r)}>Edit</Button> },
  ];

  return (
    <SuperAdminLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">Subscriptions &amp; Billing</h1>
      <Alert tone="error">{listError}</Alert>

      {revenue && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-5">
            <div className="text-xs text-on-surface-variant mb-1">Monthly Revenue</div>
            <div className="font-display font-bold text-xl text-primary">Rs. {revenue.totalMonthlyRevenue}</div>
          </Card>
          {Object.entries(revenue.businessCountByPlan || {}).map(([p, count]) => (
            <Card key={p} className="p-5">
              <div className="text-xs text-on-surface-variant mb-1 uppercase font-mono">{p}</div>
              <div className="font-display font-bold text-xl text-ink">{count}</div>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <Table columns={columns} rows={rows} loading={loading} />
      </Card>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={`Edit subscription — ${editing?.name}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Select label="Plan" value={plan} onChange={(e) => setPlan(e.target.value)}>
            <option value="trial">Trial</option>
            <option value="starter">Starter (Rs. 2,200)</option>
            <option value="growth">Growth (Rs. 3,000)</option>
            <option value="business">Business (Rs. 4,000)</option>
            <option value="enterprise">Enterprise (Rs. 10,000)</option>
          </Select>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Expiry date</span>
            <input type="date" className="px-3 py-2.5 rounded-lg border border-outline text-sm"
              value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </label>
        </div>
      </Modal>
    </SuperAdminLayout>
  );
}