import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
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

const STATUS_TONE = { free: "success", occupied: "danger", reserved: "warning" };

export default function Tables() {
  const { business } = useAuth();
  const currency = business?.currency || "PKR";

  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [number, setNumber] = useState("");
  const [capacity, setCapacity] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [detail, setDetail] = useState(null);

  function load() {
    setLoading(true);
    api
      .get(ENDPOINTS.tables)
      .then((res) => setTables(res.data.data))
      .catch((err) => setListError(getErrorMessage(err, "Could not load tables.")))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await api.post(ENDPOINTS.tables, {
        number: number.trim(),
        capacity: capacity ? parseInt(capacity) : undefined,
      });
      setModalOpen(false);
      setNumber("");
      setCapacity("");
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(table, status) {
    try {
      await api.patch(ENDPOINTS.tableStatus(table.id), { status });
      load();
      setDetail(null);
    } catch (err) {
      setListError(getErrorMessage(err, "Could not update table status."));
    }
  }

  async function openDetail(table) {
    if (table.status !== "occupied") {
      setDetail({ ...table, sales: [] });
      return;
    }
    try {
      const { data } = await api.get(ENDPOINTS.tableById(table.id));
      setDetail(data.data);
    } catch (err) {
      setListError(getErrorMessage(err, "Could not load table detail."));
    }
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="font-display font-bold text-xl text-ink">Tables</h1>
        <Button onClick={() => setModalOpen(true)}>+ New Table</Button>
      </div>

      <Alert tone="error">{listError}</Alert>

      {loading ? (
        <div className="text-sm text-on-surface-variant mt-4">Loading…</div>
      ) : tables.length === 0 ? (
        <Card className="p-10 text-center text-sm text-on-surface-variant mt-3">No tables yet. Add your first one.</Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-3">
          {tables.map((t) => (
            <button key={t.id} onClick={() => openDetail(t)} className="text-left">
              <Card className={`p-4 hover:shadow-raised transition-shadow ${t.status === "occupied" ? "border-status-danger/40" : ""}`}>
                <div className="font-display font-bold text-lg text-ink">Table {t.number}</div>
                {t.capacity && <div className="text-xs text-on-surface-variant mb-2">Seats {t.capacity}</div>}
                <Badge tone={STATUS_TONE[t.status]} className="mt-1">{t.status}</Badge>
              </Card>
            </button>
          ))}
        </div>
      )}

      {/* New table */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New table"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving || !number.trim()}>{saving ? "Saving…" : "Save"}</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input label="Table number / name" required autoFocus placeholder="T1" value={number} onChange={(e) => setNumber(e.target.value)} />
          <Input label="Seating capacity (optional)" type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          <Alert tone="error">{formError}</Alert>
        </form>
      </Modal>

      {/* Table detail */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail ? `Table ${detail.number}` : ""}
        footer={
          detail && (
            <>
              <Button variant="outline" onClick={() => setStatus(detail, "free")}>Mark Free</Button>
              <Button variant="outline" onClick={() => setStatus(detail, "reserved")}>Mark Reserved</Button>
              <Button onClick={() => setStatus(detail, "occupied")}>Mark Occupied</Button>
            </>
          )
        }
      >
        {detail && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-on-surface-variant">Status:</span>
              <Badge tone={STATUS_TONE[detail.status]}>{detail.status}</Badge>
            </div>

            {detail.status === "occupied" && detail.sales?.length > 0 ? (
              <div>
                <div className="text-sm font-medium text-ink mb-2">Current order</div>
                {detail.sales.map((s) => (
                  <div key={s.id} className="border border-outline rounded-lg p-3 mb-2">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-mono text-xs">{s.invoiceNo}</span>
                      <span className="font-semibold">{formatMoney(s.total, currency)}</span>
                    </div>
                    <div className="text-xs text-on-surface-variant space-y-1">
                      {s.items.map((i) => (
                        <div key={i.id} className="flex justify-between">
                          <span>{i.product.name} × {i.quantity}</span>
                          <span>{formatMoney(i.lineTotal, currency)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant">No open order on this table right now.</p>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}