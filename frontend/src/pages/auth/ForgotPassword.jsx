import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function ForgotPassword() {
  const [step, setStep] = useState("request"); // request | reset | done
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function sendCode(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post(ENDPOINTS.forgotPassword, { email: email.trim() });
      setInfo("If this email is registered, we sent a 6-digit code to it.");
      setStep("reset");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await api.post(ENDPOINTS.resetPassword, {
        email: email.trim(),
        otp: otp.trim(),
        newPassword: password,
      });
      setStep("done");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (step === "done") {
    return (
      <AuthLayout title="Password changed">
        <div className="text-center py-2">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-sm text-on-surface-variant mb-6">You can now log in with your new password.</p>
          <Button as={Link} to="/login" className="w-full">Go to login</Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle={step === "request" ? "Enter your email and we will send you a code." : "Enter the code and choose a new password."}
      footer={<Link to="/login" className="font-semibold text-primary">Back to login</Link>}
    >
      {step === "request" ? (
        <form onSubmit={sendCode} className="flex flex-col gap-4">
          <Input label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Alert tone="error">{error}</Alert>
          <Button type="submit" size="lg" disabled={loading}>
            {loading ? "Sending…" : "Send code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={resetPassword} className="flex flex-col gap-4">
          <Alert tone="info">{info}</Alert>
          <Input
            label="Verification code"
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            className="text-center font-mono text-xl tracking-[0.5em]"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          />
          <PasswordInput label="New password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <PasswordInput label="Confirm new password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <Alert tone="error">{error}</Alert>
          <Button type="submit" size="lg" disabled={loading || otp.length !== 6}>
            {loading ? "Saving…" : "Change password"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}