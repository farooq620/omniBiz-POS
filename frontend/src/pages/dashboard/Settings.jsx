import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input, { Select } from "../../components/ui/Input";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";
import { COUNTRIES, OTHER_COUNTRY } from "../../lib/countries";
import { BUSINESS_CATEGORIES, categoryLabel } from "../../lib/businessCategories";

export default function Settings() {
  const { user, business, setBusiness } = useAuth();
  const isOwner = user?.role === "owner";

  const [form, setForm] = useState({ name: "", country: "PK", currency: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api
      .get(ENDPOINTS.businessGet)
      .then((res) => {
        const b = res.data.data;
        setForm({ name: b.name, country: b.country || "PK", currency: b.currency || "" });
      })
      .catch((err) => setError(getErrorMessage(err, "Could not load business settings.")))
      .finally(() => setLoading(false));
  }, []);

  const selected = COUNTRIES.find((c) => c.code === form.country);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.country === OTHER_COUNTRY && form.currency.trim().length !== 3) {
      setError("Enter your 3-letter currency code, for example QAR.");
      return;
    }

    setSaving(true);
    try {
      const payload = { name: form.name.trim(), country: form.country };
      if (form.country === OTHER_COUNTRY) payload.currency = form.currency.trim().toUpperCase();

      const { data } = await api.put(ENDPOINTS.businessUpdate, payload);
      localStorage.setItem("business", JSON.stringify(data.data));
      setBusiness(data.data);
      setSuccess("Settings saved.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">Settings</h1>

      <div className="grid md:grid-cols-2 gap-5 max-w-3xl">
        <Card className="p-6">
          <h2 className="font-display font-semibold text-ink mb-4">Business profile</h2>

          {loading ? (
            <div className="text-sm text-on-surface-variant">Loading…</div>
          ) : (
            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <Input
                label="Business name"
                required
                disabled={!isOwner}
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-ink">Business type</span>
                <div className="px-3 py-2.5 rounded-lg border border-outline bg-surface-subtle text-sm text-on-surface-variant">
                  {categoryLabel(business?.category)}
                </div>
              </div>

              <Select label="Country" disabled={!isOwner} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}>
                {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                <option value={OTHER_COUNTRY}>Other country</option>
              </Select>

              {form.country === OTHER_COUNTRY ? (
                <Input
                  label="Currency code"
                  required
                  disabled={!isOwner}
                  maxLength={3}
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
                />
              ) : (
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-ink">Currency</span>
                  <div className="px-3 py-2.5 rounded-lg border border-outline bg-surface-subtle text-sm text-on-surface-variant">
                    {selected?.currency}
                  </div>
                </div>
              )}

              {!isOwner && <Alert tone="info">Only the business owner can change these settings.</Alert>}
              <Alert tone="error">{error}</Alert>
              <Alert tone="success">{success}</Alert>

              {isOwner && (
                <Button type="submit" disabled={saving} className="self-start">
                  {saving ? "Saving…" : "Save changes"}
                </Button>
              )}
            </form>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-display font-semibold text-ink mb-4">Your account</h2>
          <div className="flex flex-col gap-3 text-sm">
            <div>
              <div className="text-xs text-on-surface-variant">Name</div>
              <div className="text-ink font-medium">{user?.name}</div>
            </div>
            <div>
              <div className="text-xs text-on-surface-variant">Email</div>
              <div className="text-ink font-medium">{user?.email}</div>
            </div>
            <div>
              <div className="text-xs text-on-surface-variant">Role</div>
              <div className="text-ink font-medium capitalize">{user?.role}</div>
            </div>
          </div>
          <Link to="/forgot-password" className="inline-block mt-5 text-sm font-semibold text-primary">
            Change password →
          </Link>
        </Card>
      </div>
    </DashboardLayout>
  );
}