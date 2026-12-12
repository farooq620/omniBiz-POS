import { Link } from "react-router-dom";
import PublicLayout from "../../components/layout/PublicLayout";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { PLANS, SITE, formatPKR, whatsappLink } from "../../lib/siteConfig";

// Yahan sirf wahi rows rakho jo sach hon. Kisi doosre software ka naam ya unki price
// tab likhna jab aapne khud verify ki ho.
const COMPARE = [
  { feature: "Stock updates after every sale", register: "Manual, often wrong", omnibiz: "Automatic" },
  { feature: "Printed bill with barcode", register: "Handwritten", omnibiz: "Yes" },
  { feature: "Profit and loss report", register: "Hours of calculation", omnibiz: "One click" },
  { feature: "Udhaar per customer", register: "Diary", omnibiz: "Recorded against each customer" },
  { feature: "Staff accountability", register: "None", omnibiz: "Separate logins and permissions" },
  { feature: "Backup if the shop loses the register", register: "None", omnibiz: "Data is stored in the cloud" },
];

const FAQ = [
  { q: `How does the ${SITE.trialDays}-day free trial work?`, a: "Sign up and use the software with no card. If you like it, choose a plan. If not, you don't pay anything." },
  { q: "How do I pay?", a: "Choose a plan and message us on WhatsApp or use the contact form. We will share the payment options." },
  { q: "What if I don't renew?", a: "Your account is suspended (you can't log in) until payment is received. Your data is kept." },
  { q: "Can I change my plan later?", a: "Yes. Message us and we will move you to the new plan." },
  { q: "Do I need special hardware?", a: "No. It runs in a browser on a PC, tablet or phone. A barcode scanner and thermal printer are optional." },
];

export default function Pricing() {
  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-4 md:px-8 pt-12 pb-8 text-center">
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-ink mb-3">Simple monthly pricing</h1>
        <p className="text-sm text-on-surface-variant max-w-xl mx-auto">
          No setup fee. Start with a {SITE.trialDays}-day free trial. Pick the plan that fits your shop.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 pb-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PLANS.map((p) => (
          <Card key={p.name} className={`p-6 flex flex-col ${p.highlight ? "border-2 border-primary shadow-raised" : ""}`}>
            {p.highlight && <div className="text-xs font-mono font-semibold text-primary mb-2">Best value</div>}
            <h2 className="font-display font-bold text-lg text-ink">{p.name}</h2>
            <p className="text-xs text-on-surface-variant mb-4">{p.tagline}</p>
            <div className="mb-5">
              <span className="font-display font-extrabold text-3xl text-ink">{formatPKR(p.price)}</span>
              <span className="text-sm text-on-surface-variant"> / month</span>
            </div>
            <ul className="space-y-2 text-sm text-ink mb-6 flex-1">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2"><span className="text-status-success">✓</span>{f}</li>
              ))}
            </ul>
            <Button as={Link} to={`/contact?plan=${encodeURIComponent(p.name)}`} variant={p.highlight ? "secondary" : "primary"} className="w-full">
              Choose {p.name}
            </Button>
            <a
              href={whatsappLink(`Hi, I am interested in the ${p.name} plan (${formatPKR(p.price)}/month)`)}
              target="_blank" rel="noreferrer"
              className="mt-3 text-center text-sm font-semibold text-whatsapp hover:underline"
            >
              or ask on WhatsApp
            </a>
          </Card>
        ))}
      </section>

      <section className="bg-surface-subtle py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-8">
          <h2 className="font-display font-bold text-2xl text-ink mb-6 text-center">OmniBiz vs paper register or Excel</h2>
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-subtle border-b border-outline">
                <tr>
                  <th className="text-left px-4 py-3 font-mono text-xs uppercase text-on-surface-variant">Feature</th>
                  <th className="text-left px-4 py-3 font-mono text-xs uppercase text-on-surface-variant">Register / Excel</th>
                  <th className="text-left px-4 py-3 font-mono text-xs uppercase text-primary">OmniBiz</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.feature} className="border-b border-outline last:border-0">
                    <td className="px-4 py-3 text-ink">{r.feature}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{r.register}</td>
                    <td className="px-4 py-3 font-semibold text-primary">{r.omnibiz}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 md:px-8">
          <h2 className="font-display font-bold text-2xl text-ink mb-6 text-center">Questions</h2>
          <div className="space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="bg-white border border-outline rounded-lg px-5 py-4 group">
                <summary className="font-display font-semibold text-ink cursor-pointer">{f.q}</summary>
                <p className="text-sm text-on-surface-variant mt-3 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}