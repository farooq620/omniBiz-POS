import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import { useSuperAdminAuth } from "../../context/SuperAdminAuthContext";
import { SITE } from "../../lib/siteConfig";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: "🏠", end: true },
  { to: "/admin/businesses", label: "Businesses", icon: "🏢" },
  { to: "/admin/users", label: "Users", icon: "👤" },
  { to: "/admin/sessions", label: "Sessions", icon: "🟢" },
  { to: "/admin/subscriptions", label: "Subscriptions", icon: "💳" },
  { to: "/admin/system-health", label: "System Health", icon: "🖥️" },
  { to: "/admin/reports", label: "Reports", icon: "📊" },
  { to: "/admin/audit-logs", label: "Audit Logs", icon: "📋" },
];

export default function SuperAdminLayout({ children }) {
  const { superAdmin, logout } = useSuperAdminAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-surface-canvas lg:flex">
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-tertiary text-white flex flex-col transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shrink-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center gap-2 border-b border-white/10 shrink-0 safe-top">
          <span className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-white font-display font-bold text-sm">A</span>
          <div>
            <div className="font-display font-bold text-sm leading-tight">{SITE.name}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-white/50">Super Admin</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? "bg-secondary text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-white/60 safe-bottom">
          <div className="font-semibold text-white truncate">{superAdmin?.name}</div>
          <div className="truncate">{superAdmin?.email}</div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-outline px-4 md:px-6 py-3 flex items-center justify-between safe-top">
          <button onClick={() => setOpen(true)} className="lg:hidden text-2xl text-ink" aria-label="Open menu">☰</button>
          <div className="hidden lg:block" />
          <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}