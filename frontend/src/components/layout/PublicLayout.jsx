import { Link } from "react-router-dom";
import { useState } from "react";
import Button from "../ui/Button";
import { SITE, whatsappLink } from "../../lib/siteConfig";

const NAV = [
  { label: "Features", href: "/#features" },
  { label: "Industries", href: "/#industries" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

export default function PublicLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-outline safe-top">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-display font-bold text-sm">O</span>
            <span className="font-display font-bold text-lg text-primary">{SITE.name}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {NAV.map((n) => (
              <a key={n.label} href={n.href} className="font-display text-sm font-semibold text-on-surface-variant hover:text-ink">
                {n.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="font-display text-sm font-semibold text-on-surface-variant hover:text-ink">Login</Link>
            <Button as={Link} to="/signup" variant="secondary" size="sm">Start Free Trial</Button>
          </div>

          <button className="md:hidden text-2xl text-ink" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-outline bg-white px-4 py-4 flex flex-col gap-3">
            {NAV.map((n) => (
              <a key={n.label} href={n.href} onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink py-1">{n.label}</a>
            ))}
            <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink py-1">Login</Link>
            <Button as={Link} to="/signup" variant="secondary" size="sm" onClick={() => setMenuOpen(false)}>Start Free Trial</Button>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Floating WhatsApp button, har page par */}
      <a
      
  href={whatsappLink("Hi, I want to know more about OmniBiz")}
  target="_blank"
  rel="noreferrer"
  aria-label="Chat on WhatsApp"
  className="fixed right-4 z-40 w-14 h-14 rounded-full bg-whatsapp text-white shadow-raised flex items-center justify-center text-2xl"
  style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
>
  💬
</a>
      <footer className="bg-primary-dark text-white/80">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="font-display font-bold text-white mb-3">{SITE.name}</div>
            <p className="text-sm text-white/60">Billing, stock and business management software for shops, restaurants and service businesses.</p>
          </div>
          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-3">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/#features" className="hover:text-white">Features</a></li>
              <li><Link to="/pricing" className="hover:text-white">Pricing</Link></li>
              <li><Link to="/signup" className="hover:text-white">Free Trial</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-3">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>WhatsApp: {SITE.phoneDisplay}</li>
              <li>{SITE.email}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
          © {new Date().getFullYear()} {SITE.name}. Built by {SITE.owner}. All rights reserved.
        </div>
      </footer>
    </div>
  );
}