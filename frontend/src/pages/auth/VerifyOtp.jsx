import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";

export default function VerifyOtp() {
  const [params] = useSearchParams();
  const emailFromUrl = params.get("email") || "";

  const [email, setEmail] = useState(emailFromUrl);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(
    emailFromUrl ? `We sent a 6-digit code to ${emailFromUrl}. It expires in 10 minutes.` : ""
  );
  const [done, setDone] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function handleVerify(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post(ENDPOINTS.verifyOtp, { email: email.trim(), otp: otp.trim() });
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setInfo("");
    try {
      await api.post(ENDPOINTS.resendOtp, { email: email.trim() });
      setInfo("A new code has been sent. Check your inbox and spam folder.");
      setCooldown(30);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (done) {
    return (
      <AuthLayout title="Email verified">
        <div className="text-center py-2">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-sm text-on-surface-variant mb-6">
            Thank you. Your account is now under review. We will email you as soon as it is approved,
            and then you can log in.
          </p>
          <Button as={Link} to="/login" className="w-full">Go to login</Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit code we emailed you."
      footer={<Link to="/login" className="font-semibold text-primary">Back to login</Link>}
    >
      <form onSubmit={handleVerify} className="flex flex-col gap-4">
        {!emailFromUrl && (
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        )}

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

        <Alert tone="info">{info}</Alert>
        <Alert tone="error">{error}</Alert>

        <Button type="submit" size="lg" disabled={loading || otp.length !== 6}>
          {loading ? "Verifying…" : "Verify"}
        </Button>

        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || !email}
          className="text-sm font-semibold text-primary disabled:text-on-surface-variant disabled:cursor-not-allowed"
        >
          {cooldown > 0 ? `Resend code in ${cooldown}s` : "Didn't get it? Resend code"}
        </button>
      </form>
    </AuthLayout>
  );
}