import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Alert from "../../components/ui/Alert";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  // Pehle se login hai to seedha dashboard
  if (user && localStorage.getItem("accessToken")) {
    return <Navigate to="/app" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const res = await login(form.email.trim(), form.password);
    if (res.success) navigate("/app", { replace: true });
    else setError(res.message);
  }

  const notVerified = error.toLowerCase().includes("not verified");

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your OmniBiz account."
      footer={
        <>
          New to OmniBiz?{" "}
          <Link to="/signup" className="font-semibold text-primary">Start your free trial</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <PasswordInput
          label="Password"
          required
          autoComplete="current-password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <div className="text-right -mt-2">
          <Link to="/forgot-password" className="text-sm font-semibold text-primary">
            Forgot password?
          </Link>
        </div>

        <Alert tone="error">{error}</Alert>
        {notVerified && (
          <Link
            to={`/verify-otp?email=${encodeURIComponent(form.email.trim())}`}
            className="text-sm font-semibold text-primary -mt-2"
          >
            Verify your email now →
          </Link>
        )}

        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </AuthLayout>
  );
}