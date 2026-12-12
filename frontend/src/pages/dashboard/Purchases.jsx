import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import { Select } from "../../components/ui/Input";
import ManualProductSearch from "../../components/billing/ManualProductSearch";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";
import { formatMoney } from "../../lib/currency";

export default function Purchases() {
  const { business } = useAuth();
  const currency = business?.currency || "PKR";

  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [items, setItems] = useState([]); // { productId, name, cost, qty }
  const [paidAmount, setPaidAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [detail, setDetail] = useState(null);

  function load() {
    setLoading(true);
    api
      .get(ENDPOINTS.purchases)
      .then((res) => setPurchases(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load purchases.")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get(ENDPOINTS.suppliers).then((res) => setSuppliers(res.data.data)).catch(() => {});
  }, []);

  function openCreate() {
    setSupplierId("");
    setItems([]);
    setPaidAmount("");
    setFormError("");
    setModalOpen(true);
  }

  function addItem(product) {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) return prev.map((i) => i.productId === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { productId: product.id, name: product.name, cost: product.costPrice, qty: 1 }];
    });
  }

  function updateItem(productId, field, value) {
    setItems((prev) => prev.map((i) => i.productId === productId ? { ...i, [field]: value } : i));
  }

  function removeItem(productId) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  const subtotal = items.reduce((sum, i) => sum + Number(i.cost || 0) * Number(i.qty || 0), 0);

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");
    if (items.length === 0) {
      setFormError("Add at least one product.");
      return;
    }
    setSaving(true);
    try {
      await api.post(ENDPOINTS.purchases, {
        supplierId: supplierId || undefined,
        items: items.map((i) => ({ productId: i.productId, quantity: Number(i.qty), cost: Number(i.cost) })),
        paidAmount: paidAmount === "" ? undefined : Number(paidAmount),
        updateCostPrice: true,
      });
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function openDetail(p) {
    try {
      const { data } = await api.get(ENDPOINTS.purchaseById(p.id));
      setDetail(data.data);
    } catch (err) {
      setListError(getErrorMessage(err, "Could not load this purchase."));
    }
  }

  const columns = [
    { key: "purchaseNo", label: "Purchase #", render: (r) => <span className="font-mono text-xs">{r.purchaseNo}</span> },
    { key: "date", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
    { key: "supplier", label: "Supplier", render: (r) => r.supplier?.name || "—" },
    { key: "total", label: "Total", align: "right", render: (r) => formatMoney(r.total, currency) },
    { key: "actions", label: "", align: "right", render: (r) => <Button size="sm" variant="outline" onClick={() => openDetail(r)}>View</Button> },
  ];

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="font-display font-bold text-xl text-ink">Purchases</h1>
        <Button onClick={openCreate}>+ New Purchase</Button>
      </div>

      <Alert tone="error">{listError}</Alert>

      <Card className="mt-3">
        <Table columns={columns} rows={purchases} loading={loading} emptyMessage="No purchases recorded yet." />
      </Card>

      {/* New purchase */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New purchase"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : `Save — ${formatMoney(subtotal, currency)}`}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Select label="Supplier (optional)" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            <option value="">No supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>

          <div>
            <span className="text-sm font-medium text-ink block mb-1.5">Add products</span>
            <ManualProductSearch currency={currency} onAdd={addItem} />
          </div>

          {items.length > 0 && (
            <div className="border border-outline rounded-lg divide-y divide-outline">
              {items.map((i) => (
                <div key={i.productId} className="flex items-center gap-3 p-3">
                  <span className="flex-1 text-sm text-ink truncate">{i.name}</span>
                  <input
                    type="number" min="0" step="0.01" value={i.cost}
                    onChange={(e) => updateItem(i.productId, "cost", e.target.value)}
                    className="w-24 px-2 py-1.5 rounded border border-outline text-sm font-mono"
                    placeholder="Cost"
                  />
                  <input
                    type="number" min="1" value={i.qty}
                    onChange={(e) => updateItem(i.productId, "qty", e.target.value)}
                    className="w-16 px-2 py-1.5 rounded border border-outline text-sm font-mono"
                    placeholder="Qty"
                  />
                  <button onClick={() => removeItem(i.productId)} className="text-on-surface-variant hover:text-status-danger text-lg leading-none px-1">×</button>
                </div>
              ))}
            </div>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Amount paid now (optional)</span>
            <input type="number" min="0" step="0.01" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} className="px-3 py-2 rounded-lg border border-outline text-sm" />
          </label>

          <Alert tone="info">Stock for each product will increase by the quantity you enter here.</Alert>
          <Alert tone="error">{formError}</Alert>
        </form>
      </Modal>

      {/* Detail */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `Purchase ${detail.purchaseNo}` : ""} size="lg">
        {detail && (
          <div className="flex flex-col gap-4">
            <div className="text-sm text-on-surface-variant">
              {new Date(detail.createdAt).toLocaleString()} · {detail.supplier?.name || "No supplier"}
            </div>
            <div className="border border-outline rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-surface-subtle">
                  <tr>
                    <th className="text-left px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Item</th>
                    <th className="text-right px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Qty</th>
                    <th className="text-right px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Cost</th>
                    <th className="text-right px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.items.map((i) => (
                    <tr key={i.id} className="border-t border-outline">
                      <td className="px-3 py-2">{i.product.name}</td>
                      <td className="px-3 py-2 text-right font-mono">{i.quantity}</td>
                      <td className="px-3 py-2 text-right font-mono">{formatMoney(i.costAtPurchase, currency)}</td>
                      <td className="px-3 py-2 text-right font-mono">{formatMoney(i.lineTotal, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between font-display font-bold text-ink self-end w-48">
              <span>Total</span><span>{formatMoney(detail.total, currency)}</span>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}