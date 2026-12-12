import { Navigate } from "react-router-dom";
import { useSuperAdminAuth } from "../context/SuperAdminAuthContext";

export default function SuperAdminProtectedRoute({ children }) {
  const { superAdmin } = useSuperAdminAuth();
  const token = localStorage.getItem("superAdminToken");
  if (!token || !superAdmin) return <Navigate to="/admin/login" replace />;
  return children;
}