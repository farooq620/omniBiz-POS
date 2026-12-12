import { useEffect, useState } from "react";
import SuperAdminLayout from "../../components/layout/SuperAdminLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import { superAdminApi } from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function SAUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [search, setSearch] = useState("");

  function load() {
    setLoading(true);
    superAdminApi
      .get(ENDPOINTS.saUsers, { params: search.trim() ? { search: search.trim() } : {} })
      .then((res) => setUsers(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load users.")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search]);

  async function toggleBlock(u) {
    const url = u.isBlocked ? ENDPOINTS.saUserUnblock(u.id) : ENDPOINTS.saUserBlock(u.id);
    try {
      await superAdminApi.patch(url);
      load();
    } catch (err) {
      setListError(getErrorMessage(err));
    }
  }

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role", render: (r) => <span className="font-mono text-xs uppercase">{r.role}</span> },
    { key: "business", label: "Business", render: (r) => r.business?.name || "—" },
    {
      key: "status", label: "Status",
      render: (r) => (
        <div className="flex gap-1.5 flex-wrap">
          <Badge tone={r.isVerified ? "success" : "warning"}>{r.isVerified ? "Verified" : "Unverified"}</Badge>
          {r.isBlocked && <Badge tone="danger">Blocked</Badge>}
        </div>
      ),
    },
    {
      key: "actions", label: "", align: "right",
      render: (r) => (
        <Button size="sm" variant={r.isBlocked ? "primary" : "danger"} onClick={() => toggleBlock(r)}>
          {r.isBlocked ? "Unblock" : "Block"}
        </Button>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="font-display font-bold text-xl text-ink">Users</h1>
        <input
          className="px-3 py-2 rounded-lg border border-outline text-sm w-64"
          placeholder="Search name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Alert tone="error">{listError}</Alert>

      <Card className="mt-3">
        <Table columns={columns} rows={users} loading={loading} emptyMessage="No users found." />
      </Card>
    </SuperAdminLayout>
  );
}