import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../auth/AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Alert from "../../components/ui/Alert";
import { useSuperAdminAuth } from "../../context/SuperAdminAuthContext";

export default function SALogin() {
  const { superAdmin, login } = useSuperAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (superAdmin && localStorage.getItem("superAdminToken")) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await login(email.trim(), password);
    setLoading(false);
    if (res.success) navigate("/admin", { replace: true });
    else setError(res.message);
  }

  return (
    <AuthLayout title="Super Admin" subtitle="Platform control panel. Restricted access.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordInput label="Password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Alert tone="error">{error}</Alert>
        <Button type="submit" size="lg" disabled={loading}>{loading ? "Logging in…" : "Log in"}</Button>
      </form>
    </AuthLayout>
  );
}