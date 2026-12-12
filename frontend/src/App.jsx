import { useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";

import Home from "./pages/marketing/Home";
import Pricing from "./pages/marketing/Pricing";
import Contact from "./pages/marketing/Contact";
import Privacy from "./pages/marketing/Privacy";
import Terms from "./pages/marketing/Terms";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import VerifyOtp from "./pages/auth/VerifyOtp";
import ForgotPassword from "./pages/auth/ForgotPassword";

import Overview from "./pages/dashboard/Overview";
import ComingSoonPage from "./pages/dashboard/ComingSoonPage";
import Billing from "./pages/dashboard/Billing";
import Products from "./pages/dashboard/Products";
import Categories from "./pages/dashboard/Categories";
import ProtectedRoute from "./components/ProtectedRoute";
import Sales from "./pages/dashboard/Sales";
import Customers from "./pages/dashboard/Customers";
import Tables from "./pages/dashboard/Tables";
import Suppliers from "./pages/dashboard/Suppliers";
import Purchases from "./pages/dashboard/Purchases";
import Expenses from "./pages/dashboard/Expenses";
import Reports from "./pages/dashboard/Reports";
import Staff from "./pages/dashboard/Staff";
import Settings from "./pages/dashboard/Settings";


import SuperAdminProtectedRoute from "./components/SuperAdminProtectedRoute";
import SALogin from "./pages/superadmin/SALogin";
import SADashboard from "./pages/superadmin/SADashboard";
import SABusinesses from "./pages/superadmin/SABusinesses";
import SAUsers from "./pages/superadmin/SAUsers";
import SASessions from "./pages/superadmin/SASessions";
import SASubscriptions from "./pages/superadmin/SASubscriptions";
import SASystemHealth from "./pages/superadmin/SASystemHealth";
import SAReports from "./pages/superadmin/SAReports";
import SAAuditLogs from "./pages/superadmin/SAAuditLogs";
import PendingSales from "./pages/dashboard/PendingSales";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-center p-6">
      <h1 className="font-display font-bold text-xl text-ink">Page not found</h1>
      <Link to="/" className="text-sm font-semibold text-primary">Back to home</Link>
    </div>
  );
}

// Jaise jaise agle phases mein pages banenge, ye list se nikalte jayenge
const PLACEHOLDERS = [
  { path: "billing", title: "Billing (POS)", permission: "create_sales" },
  { path: "products", title: "Products", permission: "manage_products" },
  { path: "categories", title: "Categories", permission: "manage_categories" },
  { path: "sales", title: "Sales History" },
  { path: "tables", title: "Tables" },
  { path: "customers", title: "Customers", permission: "manage_customers" },
  { path: "suppliers", title: "Suppliers", permission: "manage_purchases" },
  { path: "purchases", title: "Purchases", permission: "manage_purchases" },
  { path: "expenses", title: "Expenses", permission: "manage_expenses" },
  { path: "reports", title: "Reports", permission: "view_reports" },
  { path: "expenses", title: "Expenses", permission: "manage_expenses" },
  { path: "staff", title: "Staff" },
  { path: "settings", title: "Settings" },

];

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Marketing */}
        <Route path="/" element={<Home />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Dashboard (login zaroori) */}
        <Route path="/app" element={<ProtectedRoute><Overview /></ProtectedRoute>} />
        <Route path="/app/billing" element={<ProtectedRoute requirePermission="create_sales"><Billing /></ProtectedRoute>} />
        <Route path="/app/products" element={<ProtectedRoute requirePermission="manage_products"><Products /></ProtectedRoute>} />
        <Route path="/app/categories" element={<ProtectedRoute requirePermission="manage_categories"><Categories /></ProtectedRoute>} />
        <Route path="/app/sales" element={<ProtectedRoute><Sales /></ProtectedRoute>} />
        <Route path="/app/customers" element={<ProtectedRoute requirePermission="manage_customers"><Customers /></ProtectedRoute>} />
        <Route path="/app/tables" element={<ProtectedRoute><Tables /></ProtectedRoute>} />
        <Route path="/app/suppliers" element={<ProtectedRoute requirePermission="manage_purchases"><Suppliers /></ProtectedRoute>} />
        <Route path="/app/purchases" element={<ProtectedRoute requirePermission="manage_purchases"><Purchases /></ProtectedRoute>} />
        <Route path="/app/expenses" element={<ProtectedRoute requirePermission="manage_expenses"><Expenses /></ProtectedRoute>} />
        <Route path="/app/staff" element={<ProtectedRoute><Staff /></ProtectedRoute>} />
        <Route path="/app/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/app/pending-sales" element={<ProtectedRoute><PendingSales /></ProtectedRoute>} />
        <Route path="/app/reports" element={<ProtectedRoute requirePermission="view_reports"><Reports /></ProtectedRoute>} />
        {PLACEHOLDERS.map((p) => (
          <Route
            key={p.path}
            path={`/app/${p.path}`}
            element={
              <ProtectedRoute requirePermission={p.permission}>
                <ComingSoonPage title={p.title} />
              </ProtectedRoute>
            }
          />
        ))}

        {/* Super Admin — separate login, separate token */}
        <Route path="/admin/login" element={<SALogin />} />
        <Route path="/admin" element={<SuperAdminProtectedRoute><SADashboard /></SuperAdminProtectedRoute>} />
        <Route path="/admin/businesses" element={<SuperAdminProtectedRoute><SABusinesses /></SuperAdminProtectedRoute>} />
        <Route path="/admin/users" element={<SuperAdminProtectedRoute><SAUsers /></SuperAdminProtectedRoute>} />
        <Route path="/admin/sessions" element={<SuperAdminProtectedRoute><SASessions /></SuperAdminProtectedRoute>} />
        <Route path="/admin/subscriptions" element={<SuperAdminProtectedRoute><SASubscriptions /></SuperAdminProtectedRoute>} />
        <Route path="/admin/system-health" element={<SuperAdminProtectedRoute><SASystemHealth /></SuperAdminProtectedRoute>} />
        <Route path="/admin/reports" element={<SuperAdminProtectedRoute><SAReports /></SuperAdminProtectedRoute>} />
        <Route path="/admin/audit-logs" element={<SuperAdminProtectedRoute><SAAuditLogs /></SuperAdminProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}