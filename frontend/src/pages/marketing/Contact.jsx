import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PublicLayout from "../../components/layout/PublicLayout";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { SITE, whatsappLink } from "../../lib/siteConfig";

export default function Contact() {
  const [params] = useSearchParams();
  const plan = params.get("plan");

  const [form, setForm] = useState({
    name: "", phone: "", email: "",
    message: plan ? `I am interested in the ${plan} plan.` : "",
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      await api.post(ENDPOINTS.contactSubmit, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not send. Please try WhatsApp instead.");
    } finally {
      setSending(false);
    }
  }

  return (
    <PublicLayout>
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-12 grid md:grid-cols-5 gap-8">
        <div className="md:col-span-2">
          <h1 className="font-display font-extrabold text-3xl text-ink mb-3">Talk to us</h1>
          <p className="text-sm text-on-surface-variant mb-6">
            Questions, a demo, or help choosing a plan. WhatsApp is the fastest way to reach us.
          </p>
          <Button as="a" href={whatsappLink(plan ? `Hi, I am interested in the ${plan} plan` : "Hi, I have a question about OmniBiz")}
            target="_blank" rel="noreferrer" variant="whatsapp" size="lg" className="w-full mb-6">
            Chat on WhatsApp
          </Button>
          <div className="space-y-3 text-sm">
            <div><span className="text-on-surface-variant">WhatsApp / Phone: </span><span className="font-semibold text-ink">{SITE.phoneDisplay}</span></div>
            <div><span className="text-on-surface-variant">Email: </span><span className="font-semibold text-ink">{SITE.email}</span></div>
          </div>
        </div>

        <Card className="md:col-span-3 p-6">
          {sent ? (
            <div className="py-10 text-center">
              <div className="text-4xl mb-3">✅</div>
              <h2 className="font-display font-bold text-lg text-ink mb-2">Message received</h2>
              <p className="text-sm text-on-surface-variant">Thanks {form.name}. We will get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input label="Your name" required value={form.name} onChange={set("name")} maxLength={100} />
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Phone / WhatsApp" required value={form.phone} onChange={set("phone")} maxLength={20} />
                <Input label="Email" type="email" required value={form.email} onChange={set("email")} maxLength={120} />
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-ink">Message</span>
                <textarea
                  required rows={5} maxLength={1000}
                  value={form.message} onChange={set("message")}
                  className="px-3 py-2.5 rounded-lg border border-outline bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </label>
              {error && <div className="text-sm text-status-danger">{error}</div>}
              <Button type="submit" disabled={sending} size="lg">{sending ? "Sending…" : "Send message"}</Button>
            </form>
          )}
        </Card>
      </section>
    </PublicLayout>
  );
}