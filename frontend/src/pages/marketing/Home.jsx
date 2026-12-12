import { Link } from "react-router-dom";
import PublicLayout from "../../components/layout/PublicLayout";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Photo from "../../components/Photo";
import { SITE, MIN_PRICE, formatPKR, whatsappLink } from "../../lib/siteConfig";

const PROBLEMS = [
  { q: "Stock ka hisaab nahi milta?", a: "Every sale reduces stock automatically. You always see what is left and what is running low." },
  { q: "Cashier ki ghalti se nuqsan?", a: "Each staff member gets their own login and only the permissions you give. Every bill is recorded with who made it." },
  { q: "Udhaar yaad nahi rehta?", a: "Mark a bill as partly paid or unpaid against a customer, and see it any time. No more diary." },
];

const FEATURES = [
  { icon: "🧾", title: "Fast billing and printable bills", desc: "Scan or search products, apply a discount and print a clean bill in seconds." },
  { icon: "📦", title: "Live stock and low-stock alerts", desc: "Stock goes down with every sale and goes up with every purchase, automatically." },
  { icon: "🔖", title: "Barcode generator and scanner", desc: "Make barcodes for your own products, print labels in bulk, and scan at the counter." },
  { icon: "🍽️", title: "Tables and kitchen tokens", desc: "Dine-in, takeaway and delivery. A separate kitchen slip with items only, no prices." },
  { icon: "📊", title: "Profit, sales and stock reports", desc: "See revenue, cost, expenses and net profit. Export any report to Excel." },
  { icon: "👥", title: "Staff logins with permissions", desc: "Decide who can bill, who can edit products and who can see reports." },
];

const CATEGORIES = [
  { img: "/images/retail-shop.webp", title: "Kiryana and superstores", desc: "Scan barcodes at the counter. Stock drops automatically and low items show up before the shelf is empty." },
  { img: "/images/restaurant.webp", title: "Restaurants and cafés", desc: "Table-wise orders, kitchen tokens without prices, and dine-in, takeaway and delivery on one screen." },
  { img: "/images/salon.webp", title: "Salons and spas", desc: "Bill services and products together, keep customer history, and give each staff member a login." },
  { img: "/images/pharmacy.webp", title: "Pharmacies", desc: "Batch number and expiry date on every product, plus barcode lookup for quick billing." },
  { img: "/images/garments.webp", title: "Garments and footwear", desc: "Size, colour and variant on each product, so you know exactly which sizes are left." },
  { img: "/images/wholesale.webp", title: "Wholesale and distribution", desc: "Supplier purchase entries, bulk quantities, and udhaar records for each customer." },
];

const STEPS = [
  { n: "1", title: "Sign up", desc: "Create your account, pick your business type and country. Verify your email and we activate your account." },
  { n: "2", title: "Add your products", desc: "Add products with price and stock. OmniBiz can generate barcodes for items that don't have one." },
  { n: "3", title: "Start billing", desc: "Scan or search, print the bill, done. Billing keeps working even if the internet drops." },
];

function CtaRow({ className = "" }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <Button as={Link} to="/signup" variant="secondary" size="lg">Start {SITE.trialDays}-Day Free Trial</Button>
      <Button as="a" href={whatsappLink("Hi, I would like a demo of OmniBiz")} target="_blank" rel="noreferrer" variant="whatsapp" size="lg">
        WhatsApp Demo
      </Button>
    </div>
  );
}

export default function Home() {
  return (
    <PublicLayout>
      {/* 1 + 2. HERO + PHOTO */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pt-10 md:pt-16 pb-14 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <h1 className="font-display font-extrabold text-3xl md:text-5xl text-ink leading-tight mb-5">
            Ek app se billing, stock aur hisaab-kitaab.
          </h1>
          <p className="text-base text-on-surface-variant mb-7 max-w-xl">
            Billing, inventory, barcode, kitchen tokens, staff and reports for shops, restaurants and
            service businesses. Runs on your phone, tablet or PC.
          </p>
          <CtaRow className="mb-6" />
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-on-surface-variant">
            <li>✓ No card needed</li>
            <li>✓ Works offline</li>
            <li>✓ Phone, tablet and PC</li>
          </ul>
        </div>
        <Photo src="/images/hero-counter.webp" alt="Shop counter with billing and barcode scanner" eager className="w-full aspect-[4/3] rounded-2xl shadow-raised" />
      </section>

      {/* 3. PROBLEMS */}
      <section className="bg-surface-subtle py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-ink mb-3 max-w-2xl">Karobar ke roz ke masle, ek jagah hal.</h2>
          <p className="text-sm text-on-surface-variant mb-8 max-w-2xl">These are the problems shop owners tell us about most.</p>
          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {PROBLEMS.map((p) => (
              <Card key={p.q} className="p-6">
                <h3 className="font-display font-semibold text-ink mb-2">{p.q}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{p.a}</p>
              </Card>
            ))}
          </div>
          <CtaRow />
        </div>
      </section>

      {/* 4. FEATURES */}
     <section id="features" className="py-16 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-ink mb-10 max-w-2xl">Everything your counter needs</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {FEATURES.map((f) => (
              <Card key={f.title} className="p-6">
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="font-display font-semibold text-ink mb-2">{f.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
          <CtaRow />
        </div>
      </section>

      {/* 5. CATEGORIES */}
      <section id="industries" className="bg-surface-subtle py-16 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-ink mb-3 max-w-2xl">Aapke karobar ke liye</h2>
          <p className="text-sm text-on-surface-variant mb-10 max-w-2xl">
            Pick your business type at signup and OmniBiz shows the tools that matter for it.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {CATEGORIES.map((c) => (
              <Card key={c.title} className="overflow-hidden">
                <Photo src={c.img} alt={c.title} className="w-full h-40" />
                <div className="p-5">
                  <h3 className="font-display font-semibold text-ink mb-2">{c.title}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{c.desc}</p>
                </div>
              </Card>
            ))}
          </div>
          <CtaRow />
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-ink mb-10">Kaise kaam karta hai</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map((s) => (
              <div key={s.n} className="flex gap-4">
                <div className="shrink-0 w-10 h-10 rounded-full bg-primary text-white font-display font-bold flex items-center justify-center">{s.n}</div>
                <div>
                  <h3 className="font-display font-semibold text-ink mb-1">{s.title}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FOUNDER NOTE.
          Jab asli customers ki raaye mil jayein to yahan unke reviews (naam + shehr ke sath) lagana.
          Jhoote reviews mat lagana. */}
      <section className="bg-surface-subtle py-16">
        <div className="max-w-3xl mx-auto px-4 md:px-8 text-center">
          <h2 className="font-display font-bold text-2xl text-ink mb-4">Built and supported by one person you can talk to</h2>
          <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
            {SITE.name} is built and supported directly by {SITE.owner}. If something doesn't fit your
            shop, message on WhatsApp and you are talking to the person who builds the software.
          </p>
          <Button as="a" href={whatsappLink("Hi, I have a question about OmniBiz")} target="_blank" rel="noreferrer" variant="whatsapp">
            Message on WhatsApp
          </Button>
        </div>
      </section>

      {/* 8. PRICE */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 md:px-8 text-center">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-ink mb-3">
            Plans start at {formatPKR(MIN_PRICE)} per month
          </h2>
          <p className="text-sm text-on-surface-variant mb-6">
            No setup fee. Try it free for {SITE.trialDays} days first.
          </p>
          <Button as={Link} to="/pricing" variant="primary" size="lg">See all plans</Button>
        </div>
      </section>

      {/* 9. FINAL PUSH */}
      <section className="bg-primary py-14">
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-white mb-8">Karobar ko aasan aur munafa-bakhsh banayein.</h2>
          <CtaRow className="justify-center" />
        </div>
      </section>
    </PublicLayout>
  );
}