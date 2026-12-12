import { Link } from "react-router-dom";
import { SITE } from "../../lib/siteConfig";

export default function AuthLayout({ title, subtitle, children, footer, wide = false }) {
  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col safe-top">
      <header className="px-4 md:px-8 h-16 flex items-center">
        <Link to="/" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-display font-bold text-sm">
            O
          </span>
          <span className="font-display font-bold text-lg text-primary">{SITE.name}</span>
        </Link>
      </header>

      <main className="flex-1 flex items-start md:items-center justify-center px-4 pb-10">
        <div className={`w-full ${wide ? "max-w-xl" : "max-w-md"}`}>
          <div className="bg-white border border-outline rounded-xl shadow-raised p-6 md:p-8">
            <h1 className="font-display font-extrabold text-2xl text-ink mb-1">{title}</h1>
            {subtitle && <p className="text-sm text-on-surface-variant mb-6">{subtitle}</p>}
            {children}
          </div>
          {footer && <div className="text-center text-sm text-on-surface-variant mt-5">{footer}</div>}
        </div>
      </main>
    </div>
  );
}