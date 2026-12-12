import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Input, { Select } from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";
import { formatMoney } from "../../lib/currency";
import { openFileInNewTab } from "../../lib/fileDownload";



const EMPTY_FORM = {
  name: "", categoryId: "", costPrice: "", sellingPrice: "", stockQty: "", unit: "pcs", barcode: "",
};

export default function Products() {
  const { business } = useAuth();
  const currency = business?.currency || "PKR";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [barcodePreview, setBarcodePreview] = useState(null); // product for which barcode image is shown

  function loadCategories() {
    api.get(ENDPOINTS.categories).then((res) => setCategories(res.data.data)).catch(() => { });
  }

  function loadProducts() {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (lowStockOnly) params.lowStock = "true";
    api
      .get(ENDPOINTS.products, { params })
      .then((res) => setProducts(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load products.")))
      .finally(() => setLoading(false));
  }

  useEffect(loadCategories, []);
  useEffect(() => {
    const t = setTimeout(loadProducts, 300); // search ke waqt har letter par API call na ho
    return () => clearTimeout(t);
  }, [search, lowStockOnly]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id || "" });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({
      name: p.name,
      categoryId: p.categoryId,
      costPrice: String(p.costPrice),
      sellingPrice: String(p.sellingPrice),
      stockQty: String(p.stockQty),
      unit: p.unit || "pcs",
      barcode: p.barcode || "",
    });
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");

    if (!form.categoryId) {
      setFormError("Please create a category first.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      costPrice: form.costPrice === "" ? 0 : parseFloat(form.costPrice),
      sellingPrice: parseFloat(form.sellingPrice),
      stockQty: form.stockQty === "" ? 0 : parseInt(form.stockQty),
      unit: form.unit.trim() || "pcs",
    };
    if (form.barcode.trim()) payload.barcode = form.barcode.trim();

    setSaving(true);
    try {
      if (editing) {
        await api.put(ENDPOINTS.productById(editing.id), payload);
      } else {
        await api.post(ENDPOINTS.products, payload);
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await api.delete(ENDPOINTS.productById(deleteTarget.id));
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      setListError(getErrorMessage(err, "Could not delete this product."));
      setDeleteTarget(null);
    }
  }

  const columns = [
    { key: "name", label: "Product" },
    { key: "category", label: "Category", render: (r) => r.category?.name || "—" },
    { key: "cost", label: "Cost", align: "right", render: (r) => formatMoney(r.costPrice, currency) },
    { key: "price", label: "Price", align: "right", render: (r) => formatMoney(r.sellingPrice, currency) },
    {
      key: "stock", label: "Stock", align: "right",
      render: (r) => (
        <span className={r.stockQty <= 5 ? "text-status-warning font-semibold" : ""}>
          {r.stockQty} {r.unit}
        </span>
      ),
    },
    {
      key: "barcode", label: "Barcode",
      render: (r) =>
        r.barcode ? (
          <button
            onClick={() => setBarcodePreview(r)}
            className="font-mono text-xs text-primary underline underline-offset-2"
          >
            {r.barcode}
          </button>
        ) : (
          <Badge tone="neutral">none</Badge>
        ),
    },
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
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="font-display font-bold text-xl text-ink">Products</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => openFileInNewTab(api, ENDPOINTS.bulkBarcodeLabels, (err) => alert(getErrorMessage(err, "Could not open barcode labels.")))}
          >
            🏷️ Print All Barcodes
          </Button>
          <Button onClick={openCreate}>+ New Product</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          className="px-3 py-2 rounded-lg border border-outline text-sm w-64"
          placeholder="Search by name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-on-surface-variant">
          <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>

      <Alert tone="error">{listError}</Alert>

      {categories.length === 0 && !loading && (
        <Alert tone="info">Create a category first, then add products to it.</Alert>
      )}

      <Card className="mt-3">
        <Table columns={columns} rows={products} loading={loading} emptyMessage="No products found." />
      </Card>

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit product" : "New product"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input label="Product name" required autoFocus maxLength={150}
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

          <Select label="Category" required value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            <option value="" disabled>Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-4">

            <Input label={`Cost price (${currency}) — optional`} type="number" min="0" step="0.01"
              placeholder="Leave blank if unknown"
              value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} />
            <Input label={`Selling price (${currency})`} required type="number" min="0" step="0.01"
              value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Stock quantity" type="number" min="0"
              value={form.stockQty} onChange={(e) => setForm({ ...form, stockQty: e.target.value })} />
            <Input label="Unit" placeholder="pcs, kg, litre…"
              value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          </div>

          <Input
            label="Barcode (optional — leave blank to auto-generate)"
            value={form.barcode}
            onChange={(e) => setForm({ ...form, barcode: e.target.value })}
          />

          <Alert tone="error">{formError}</Alert>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete product"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-on-surface-variant">
          Delete <strong>{deleteTarget?.name}</strong>? It will no longer appear in billing or product lists.
        </p>
      </Modal>

      {/* Barcode image preview / print */}
      <Modal
        open={!!barcodePreview}
        onClose={() => setBarcodePreview(null)}
        title={barcodePreview?.name}
        size="sm"
        footer={
          <Button
            onClick={() => openFileInNewTab(api, ENDPOINTS.productBarcodeImage(barcodePreview.id), (err) => alert(getErrorMessage(err, "Could not open this barcode.")))}
          >
            Print
          </Button>
        }
      >
        {barcodePreview && (
          <img
            src={`${api.defaults.baseURL}${ENDPOINTS.productBarcodeImage(barcodePreview.id)}`}
            alt={barcodePreview.barcode}
            className="w-full"
          />
        )}
      </Modal>
    </DashboardLayout>
  );
}