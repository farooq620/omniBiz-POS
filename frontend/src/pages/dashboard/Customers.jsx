import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";
import { formatMoney } from "../../lib/currency";

const EMPTY_FORM = { name: "", phone: "", email: "", address: "" };
const STATUS_TONE = { paid: "success", partial: "warning", unpaid: "danger" };

export default function Customers() {
  const { business } = useAuth();
  const currency = business?.currency || "PKR";

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [historyFor, setHistoryFor] = useState(null); // full customer with sales

  function load() {
    setLoading(true);
    api
      .get(ENDPOINTS.customers, { params: search.trim() ? { search: search.trim() } : {} })
      .then((res) => setCustomers(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load customers.")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(c) {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone || "", email: c.email || "", address: c.address || "" });
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim() || undefined,
        email: form.email.trim() || undefined,
        address: form.address.trim() || undefined,
      };
      if (editing) await api.put(ENDPOINTS.customerById(editing.id), payload);
      else await api.post(ENDPOINTS.customers, payload);
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await api.delete(ENDPOINTS.customerById(deleteTarget.id));
      setDeleteTarget(null);
      load();
    } catch (err) {
      setListError(getErrorMessage(err, "Could not delete this customer."));
      setDeleteTarget(null);
    }
  }

  async function openHistory(c) {
    try {
      const { data } = await api.get(ENDPOINTS.customerById(c.id));
      setHistoryFor(data.data);
    } catch (err) {
      setListError(getErrorMessage(err, "Could not load purchase history."));
    }
  }

  const columns = [
    {
      key: "name", label: "Name",
      render: (r) => (
        <button onClick={() => openHistory(r)} className="font-medium text-primary underline underline-offset-2 text-left">
          {r.name}
        </button>
      ),
    },
    { key: "phone", label: "Phone", render: (r) => r.phone || "—" },
    { key: "email", label: "Email", render: (r) => r.email || "—" },
    {
      key: "actions", label: "", align: "right",
      render: (r) => (
        <div className="flex gap-2 justify-end">
          <Button size="sm" variant="outline" onClick={() => openEdit(r)}>Edit</Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteTarget(r)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="font-display font-bold text-xl text-ink">Customers</h1>
        <Button onClick={openCreate}>+ New Customer</Button>
      </div>

      <input
        className="px-3 py-2 rounded-lg border border-outline text-sm w-64 mb-4"
        placeholder="Search by name…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <Alert tone="error">{listError}</Alert>

      <Card className="mt-3">
        <Table columns={columns} rows={customers} loading={loading} emptyMessage="No customers yet." />
      </Card>

      {/* Add / Edit */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit customer" : "New customer"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.name.trim()}>{saving ? "Saving…" : "Save"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input label="Name" required autoFocus maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Alert tone="error">{formError}</Alert>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete customer"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-on-surface-variant">Delete <strong>{deleteTarget?.name}</strong>? Past sales linked to them will keep the record but show no customer.</p>
      </Modal>

      {/* Purchase history */}
      <Modal open={!!historyFor} onClose={() => setHistoryFor(null)} title={historyFor ? `${historyFor.name} — Purchase History` : ""} size="lg">
        {historyFor && (
          <div className="flex flex-col gap-3">
            <div className="text-sm text-on-surface-variant">
              {historyFor.phone && <span>{historyFor.phone} · </span>}
              {historyFor.email && <span>{historyFor.email}</span>}
            </div>
            {historyFor.sales.length === 0 ? (
              <div className="text-sm text-on-surface-variant py-6 text-center">No purchases yet.</div>
            ) : (
              <div className="border border-outline rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-surface-subtle">
                    <tr>
                      <th className="text-left px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Invoice</th>
                      <th className="text-left px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Date</th>
                      <th className="text-right px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Total</th>
                      <th className="text-left px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyFor.sales.map((s) => (
                      <tr key={s.id} className="border-t border-outline">
                        <td className="px-3 py-2 font-mono text-xs">{s.invoiceNo}</td>
                        <td className="px-3 py-2">{new Date(s.createdAt).toLocaleDateString()}</td>
                        <td className="px-3 py-2 text-right font-mono">{formatMoney(s.total, currency)}</td>
                        <td className="px-3 py-2"><Badge tone={STATUS_TONE[s.paymentStatus]}>{s.paymentStatus}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}