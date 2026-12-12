import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Input, { Select } from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";
import { formatMoney } from "../../lib/currency";

const CATEGORIES = ["rent", "utilities", "salary", "supplies", "maintenance", "misc"];
const EMPTY_FORM = { title: "", amount: "", category: "misc", note: "" };

export default function Expenses() {
  const { business } = useAuth();
  const currency = business?.currency || "PKR";

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  function load() {
    setLoading(true);
    api
      .get(ENDPOINTS.expenses)
      .then((res) => setExpenses(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load expenses.")))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(e) {
    setEditing(e);
    setForm({ title: e.title, amount: String(e.amount), category: e.category || "misc", note: e.note || "" });
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        amount: parseFloat(form.amount),
        category: form.category,
        note: form.note.trim() || undefined,
      };
      if (editing) await api.put(ENDPOINTS.expenseById(editing.id), payload);
      else await api.post(ENDPOINTS.expenses, payload);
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
      await api.delete(ENDPOINTS.expenseById(deleteTarget.id));
      setDeleteTarget(null);
      load();
    } catch (err) {
      setListError(getErrorMessage(err, "Could not delete this expense."));
      setDeleteTarget(null);
    }
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const columns = [
    { key: "title", label: "Title" },
    { key: "category", label: "Category", render: (r) => <span className="capitalize">{r.category}</span> },
    { key: "date", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
    { key: "amount", label: "Amount", align: "right", render: (r) => formatMoney(r.amount, currency) },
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
        <h1 className="font-display font-bold text-xl text-ink">Expenses</h1>
        <Button onClick={openCreate}>+ New Expense</Button>
      </div>

      <Card className="p-5 mb-4 max-w-xs">
        <div className="text-xs text-on-surface-variant mb-1">Total expenses</div>
        <div className="font-display font-bold text-xl text-status-danger">{formatMoney(total, currency)}</div>
      </Card>

      <Alert tone="error">{listError}</Alert>

      <Card>
        <Table columns={columns} rows={expenses} loading={loading} emptyMessage="No expenses recorded yet." />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit expense" : "New expense"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.title.trim() || !form.amount}>{saving ? "Saving…" : "Save"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input label="Title" required autoFocus maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label={`Amount (${currency})`} required type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
          </Select>
          <Input label="Note (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          <Alert tone="error">{formError}</Alert>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete expense"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-on-surface-variant">Delete <strong>{deleteTarget?.title}</strong>?</p>
      </Modal>
    </DashboardLayout>
  );
}