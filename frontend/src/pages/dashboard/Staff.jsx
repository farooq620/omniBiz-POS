import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Input, { Select } from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";

const PERMISSION_LABELS = {
  manage_products: "Manage products",
  manage_categories: "Manage categories",
  create_sales: "Use billing / POS",
  view_reports: "View reports",
  manage_customers: "Manage customers",
  manage_expenses: "Manage expenses",
  manage_purchases: "Manage purchases & suppliers",
  manage_staff: "Manage staff",
};

export default function Staff() {
  const { user } = useAuth();

  const [staff, setStaff] = useState([]);
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", email: "", password: "", role: "staff", permissions: [] });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [permModalFor, setPermModalFor] = useState(null);
  const [permDraft, setPermDraft] = useState([]);
  const [savingPerm, setSavingPerm] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  function load() {
    setLoading(true);
    api
      .get(ENDPOINTS.staff)
      .then((res) => setStaff(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load staff. Only the owner or an admin can manage staff.")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get(ENDPOINTS.permissionsList).then((res) => setAvailablePermissions(res.data.data)).catch(() => {});
  }, []);

  function openCreate() {
    setCreateForm({ name: "", email: "", password: "", role: "staff", permissions: [] });
    setFormError("");
    setCreateOpen(true);
  }

  function togglePermission(list, setList, perm) {
    setList((prev) => (prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormError("");
    if (createForm.password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    setSaving(true);
    try {
      await api.post(ENDPOINTS.staff, createForm);
      setCreateOpen(false);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function openPermissions(member) {
    setPermModalFor(member);
    setPermDraft(member.permissions || []);
  }

  async function savePermissions() {
    setSavingPerm(true);
    try {
      await api.patch(ENDPOINTS.staffPermissions(permModalFor.id), { permissions: permDraft });
      setPermModalFor(null);
      load();
    } catch (err) {
      setListError(getErrorMessage(err, "Could not update permissions."));
    } finally {
      setSavingPerm(false);
    }
  }

  async function toggleActive(member) {
    try {
      await api.patch(ENDPOINTS.staffToggleActive(member.id));
      load();
    } catch (err) {
      setListError(getErrorMessage(err, "Could not update this staff member."));
    }
  }

  async function handleDelete() {
    try {
      await api.delete(ENDPOINTS.staffById(deleteTarget.id));
      setDeleteTarget(null);
      load();
    } catch (err) {
      setListError(getErrorMessage(err, "Could not remove this staff member."));
      setDeleteTarget(null);
    }
  }

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role", render: (r) => <span className="capitalize">{r.role}</span> },
    {
      key: "permissions", label: "Permissions",
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {(r.permissions || []).length === 0 ? (
            <span className="text-xs text-on-surface-variant">none</span>
          ) : (
            r.permissions.slice(0, 2).map((p) => <Badge key={p} tone="info">{PERMISSION_LABELS[p] || p}</Badge>)
          )}
          {r.permissions?.length > 2 && <Badge tone="neutral">+{r.permissions.length - 2}</Badge>}
        </div>
      ),
    },
    { key: "status", label: "Status", render: (r) => <Badge tone={r.isActive ? "success" : "neutral"}>{r.isActive ? "Active" : "Inactive"}</Badge> },
    {
      key: "actions", label: "", align: "right",
      render: (r) => (
        <div className="flex gap-2 justify-end">
          <Button size="sm" variant="outline" onClick={() => openPermissions(r)}>Permissions</Button>
          <Button size="sm" variant="outline" onClick={() => toggleActive(r)}>{r.isActive ? "Deactivate" : "Activate"}</Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteTarget(r)}>Remove</Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="font-display font-bold text-xl text-ink">Staff</h1>
        <Button onClick={openCreate}>+ New Staff Member</Button>
      </div>

      <Alert tone="error">{listError}</Alert>

      <Card className="mt-3">
        <Table columns={columns} rows={staff} loading={loading} emptyMessage="No staff accounts yet. Only you (the owner) can log in right now." />
      </Card>

      {/* Create staff */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New staff member"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>{saving ? "Creating…" : "Create account"}</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input label="Name" required autoFocus maxLength={100} value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} />
          <Input label="Email" type="email" required value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} />
          <PasswordInput label="Password (at least 8 characters)" required value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} />

          <Select label="Role" value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </Select>

          <div>
            <span className="text-sm font-medium text-ink block mb-2">Permissions</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {availablePermissions.map((perm) => (
                <label key={perm} className="flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={createForm.permissions.includes(perm)}
                    onChange={() => togglePermission(createForm.permissions, (fn) => setCreateForm((f) => ({ ...f, permissions: fn(f.permissions) })), perm)}
                  />
                  {PERMISSION_LABELS[perm] || perm}
                </label>
              ))}
            </div>
          </div>

          <Alert tone="error">{formError}</Alert>
        </form>
      </Modal>

      {/* Edit permissions */}
      <Modal
        open={!!permModalFor}
        onClose={() => setPermModalFor(null)}
        title={permModalFor ? `Permissions — ${permModalFor.name}` : ""}
        footer={
          <>
            <Button variant="outline" onClick={() => setPermModalFor(null)}>Cancel</Button>
            <Button onClick={savePermissions} disabled={savingPerm}>{savingPerm ? "Saving…" : "Save"}</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {availablePermissions.map((perm) => (
            <label key={perm} className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={permDraft.includes(perm)}
                onChange={() => togglePermission(permDraft, setPermDraft, perm)}
              />
              {PERMISSION_LABELS[perm] || perm}
            </label>
          ))}
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Remove staff member"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Remove</Button>
          </>
        }
      >
        <p className="text-sm text-on-surface-variant">
          Remove <strong>{deleteTarget?.name}</strong>? They will no longer be able to log in. Sales and purchases they recorded will be kept.
        </p>
      </Modal>
    </DashboardLayout>
  );
}