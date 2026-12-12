import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import Button from "../../components/ui/Button";
import Input, { Select } from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { BUSINESS_CATEGORIES } from "../../lib/businessCategories";
import { COUNTRIES, OTHER_COUNTRY } from "../../lib/countries";
import { SITE } from "../../lib/siteConfig";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    businessName: "",
    category: "GENERAL_RETAIL",
    name: "",
    email: "",
    password: "",
    country: "PK",
    currency: "",
  });
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const selected = COUNTRIES.find((c) => c.code === form.country);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.country === OTHER_COUNTRY && form.currency.trim().length !== 3) {
      setError("Enter your 3-letter currency code, for example QAR.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        businessName: form.businessName.trim(),
        category: form.category,
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        country: form.country,
      };
      if (form.country === OTHER_COUNTRY) payload.currency = form.currency.trim().toUpperCase();

      const { data } = await api.post(ENDPOINTS.register, payload);
      // Backend ka wapas kiya hua email use karo (wo normalize ho chuka hota hai)
      navigate(`/verify-otp?email=${encodeURIComponent(data.data.email)}`, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const alreadyRegistered = error.toLowerCase().includes("already registered");

  return (
    <AuthLayout
      wide
      title="Start your free trial"
      subtitle={`${SITE.trialDays} days free. No card needed.`}
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary">Log in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Business name" required maxLength={100} value={form.businessName} onChange={set("businessName")} />

        <Select label="Business type" value={form.category} onChange={set("category")}>
          {BUSINESS_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </Select>

        <div className="grid sm:grid-cols-2 gap-4">
          <Select label="Country" value={form.country} onChange={set("country")}>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
            <option value={OTHER_COUNTRY}>Other country</option>
          </Select>

          {form.country === OTHER_COUNTRY ? (
            <Input
              label="Currency code"
              required
              maxLength={3}
              placeholder="e.g. QAR"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
            />
          ) : (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Currency</span>
              <div className="px-3 py-2.5 rounded-lg border border-outline bg-surface-subtle text-sm text-ink">
                {selected?.currency}
              </div>
            </div>
          )}
        </div>

        <Input label="Your name" required maxLength={100} autoComplete="name" value={form.name} onChange={set("name")} />
        <Input label="Email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} />
        <PasswordInput
          label="Password (at least 8 characters)"
          required
          autoComplete="new-password"
          value={form.password}
          onChange={set("password")}
        />

        <label className="flex items-start gap-2 text-sm text-on-surface-variant">
          <input
            type="checkbox"
            required
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            I agree to the{" "}
            <Link to="/terms" target="_blank" className="font-semibold text-primary">Terms</Link> and{" "}
            <Link to="/privacy" target="_blank" className="font-semibold text-primary">Privacy Policy</Link>.
          </span>
        </label>

        <Alert tone="error">{error}</Alert>
        {alreadyRegistered && (
          <div className="text-sm -mt-2">
            <Link to="/login" className="font-semibold text-primary">Log in</Link>
            {" or "}
            <Link
              to={`/verify-otp?email=${encodeURIComponent(form.email.trim())}`}
              className="font-semibold text-primary"
            >
              verify your email
            </Link>
          </div>
        )}

        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}