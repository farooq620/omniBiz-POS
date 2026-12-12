import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import { useAuth } from "../../context/AuthContext";
import { SITE } from "../../lib/siteConfig";
import { categoryLabel } from "../../lib/businessCategories";
import SyncStatus from "../SyncStatus";
import { useOffline } from "../../context/OfflineContext";

const NAV = [
  { to: "/app", label: "Overview", icon: "🏠", end: true },
  { to: "/app/billing", label: "Billing (POS)", icon: "🧾", permission: "create_sales" },
  { to: "/app/sales", label: "Sales History", icon: "📈" },
  { to: "/app/tables", label: "Tables", icon: "🍽️", categories: ["RESTAURANT", "BAKERY"] },
  { to: "/app/products", label: "Products", icon: "📦", permission: "manage_products" },
  { to: "/app/categories", label: "Categories", icon: "🗂️", permission: "manage_categories" },
  { to: "/app/customers", label: "Customers", icon: "👤", permission: "manage_customers" },
  { to: "/app/suppliers", label: "Suppliers", icon: "🚚", permission: "manage_purchases" },
  { to: "/app/purchases", label: "Purchases", icon: "🛍️", permission: "manage_purchases" },
  { to: "/app/expenses", label: "Expenses", icon: "💸", permission: "manage_expenses" },
  { to: "/app/reports", label: "Reports", icon: "📊", permission: "view_reports" },
  { to: "/app/staff", label: "Staff", icon: "👥", roles: ["owner", "admin"] },
  { to: "/app/settings", label: "Settings", icon: "⚙️" },
];

export default function DashboardLayout({ children }) {
  const { user, business, can, logout } = useAuth();
  const navigate = useNavigate();
  const { pending, failed } = useOffline();
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const items = NAV.filter(
    (i) =>
      (!i.permission || can(i.permission)) &&
      (!i.roles || i.roles.includes(user?.role)) &&
      (!i.categories || i.categories.includes(business?.category))
  );

  async function handleLogout() {
    const unsynced = pending + failed;
    if (
      unsynced > 0 &&
      !window.confirm(`${unsynced} sale(s) are not synced yet. Please sync before logging out. Log out anyway?`)
    ) {
      return;
    }
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-surface-canvas lg:flex">
      {open && <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-outline flex flex-col transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shrink-0 ${open ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="h-16 px-5 flex items-center gap-2 border-b border-outline shrink-0 safe-top">
          <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-display font-bold text-sm">
            O
          </span>
          <span className="font-display font-bold text-lg text-primary">{SITE.name}</span>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                  ? "bg-primary text-white"
                  : "text-on-surface-variant hover:bg-surface-subtle hover:text-ink"
                }`
              }
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-outline text-xs text-on-surface-variant safe-bottom">
          <div className="font-semibold text-ink truncate">{user?.name}</div>
          <div className="capitalize">{user?.role}</div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-outline px-4 md:px-6 py-3 flex items-center justify-between gap-3 safe-top">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden text-2xl text-ink"
              aria-label="Open menu"
            >
              ☰
            </button>
            <div className="min-w-0">
              <div className="font-display font-semibold text-ink truncate">{business?.name}</div>
              <div className="text-xs text-on-surface-variant truncate">{categoryLabel(business?.category)}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <SyncStatus />
            <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}