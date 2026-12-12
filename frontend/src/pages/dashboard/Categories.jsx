import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null = create, object = edit
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function load() {
    setLoading(true);
    api
      .get(ENDPOINTS.categories)
      .then((res) => setCategories(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load categories.")))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setName("");
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(cat) {
    setEditing(cat);
    setName(cat.name);
    setFormError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      if (editing) {
        await api.put(ENDPOINTS.categoryById(editing.id), { name: name.trim() });
      } else {
        await api.post(ENDPOINTS.categories, { name: name.trim() });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.delete(ENDPOINTS.categoryById(deleteTarget.id));
      setDeleteTarget(null);
      load();
    } catch (err) {
      setListError(getErrorMessage(err, "Could not delete this category."));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    { key: "name", label: "Category" },
    { key: "products", label: "Products", render: (r) => r._count?.products ?? "—" },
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
        <h1 className="font-display font-bold text-xl text-ink">Categories</h1>
        <Button onClick={openCreate}>+ New Category</Button>
      </div>

      <Alert tone="error">{listError}</Alert>

      <Card className="mt-3">
        <Table columns={columns} rows={categories} loading={loading} emptyMessage="No categories yet. Create your first one." />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit category" : "New category"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !name.trim()}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input label="Category name" required autoFocus maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
          <Alert tone="error">{formError}</Alert>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete category"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-on-surface-variant">
          Delete <strong>{deleteTarget?.name}</strong>? Products already in this category will not be deleted,
          but you won't be able to pick this category for new products.
        </p>
      </Modal>
    </DashboardLayout>
  );
}