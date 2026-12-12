import { useEffect, useState } from "react";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import Input from "../ui/Input";

// Walk-in customer (koi select nahi), ya existing customer, ya naya bana kar select.
export default function CustomerSelect({ selected, onSelect }) {
  const [open, setOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      api.get(ENDPOINTS.customers, { params: search ? { search } : {} })
        .then((res) => setCustomers(res.data.data))
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [open, search]);

  async function handleCreate() {
    if (!newName.trim()) return;
    const { data } = await api.post(ENDPOINTS.customers, { name: newName.trim(), phone: newPhone.trim() || undefined });
    onSelect(data.data);
    setNewName("");
    setNewPhone("");
    setCreating(false);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-outline text-sm text-left hover:bg-surface-subtle"
      >
        <span className={selected ? "text-ink font-medium" : "text-on-surface-variant"}>
          {selected ? selected.name : "Walk-in customer"}
        </span>
        <span className="text-primary text-xs font-semibold">Change</span>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Select customer" size="sm">
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => { onSelect(null); setOpen(false); }}
            className="text-left px-3 py-2.5 rounded-lg border border-outline text-sm hover:bg-surface-subtle"
          >
            Walk-in customer (no record)
          </button>

          {!creating ? (
            <>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customers…"
                className="px-3 py-2 rounded-lg border border-outline text-sm"
              />
              <div className="max-h-48 overflow-y-auto flex flex-col gap-1">
                {customers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => { onSelect(c); setOpen(false); }}
                    className="text-left px-3 py-2 rounded-lg text-sm hover:bg-surface-subtle"
                  >
                    <div className="font-medium text-ink">{c.name}</div>
                    {c.phone && <div className="text-xs text-on-surface-variant">{c.phone}</div>}
                  </button>
                ))}
                {customers.length === 0 && <div className="text-sm text-on-surface-variant px-3 py-2">No matches.</div>}
              </div>
              <Button variant="outline" size="sm" onClick={() => setCreating(true)}>+ New customer</Button>
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <Input label="Name" autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} />
              <Input label="Phone (optional)" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setCreating(false)}>Back</Button>
                <Button size="sm" onClick={handleCreate} disabled={!newName.trim()}>Save & Select</Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}