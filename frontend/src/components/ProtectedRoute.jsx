import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, requirePermission }) {
  const { user, can } = useAuth();
  const token = localStorage.getItem("accessToken");

  if (!token || !user) return <Navigate to="/login" replace />;
  if (requirePermission && !can(requirePermission)) {
    return (
      <div className="p-8 text-center text-sm text-on-surface-variant">
        You don't have permission to view this page. Ask your business owner to grant it.
      </div>
    );
  }
  return children;
}