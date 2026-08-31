import { useState } from "react";
import AuthLayout from "../components/AuthLayout";
import Input from "../components/Input";
import {
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../services/api";

function ForgotPasswordPage({ onNavigate }) {
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSendOTP(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const data = await forgotPassword(email);

      setMessage(
        data.message || "A 6-digit OTP has been sent to your email."
      );

      setStep(2);
    } catch (err) {
      setError(err.message || "Unable to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOTP(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const data = await verifyOTP(email, otp);

      setMessage(
        data.message || "OTP verified successfully."
      );

      setStep(3);
    } catch (err) {
      setError(err.message || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const data = await resetPassword(
        email,
        otp,
        newPassword
      );

      setMessage(
        data.message || "Password reset successfully."
      );

      setTimeout(() => {
        onNavigate("login");
      }, 1500);
    } catch (err) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  }

  function handleBack() {
    if (step === 1) {
      onNavigate("home");
    } else if (step === 2) {
      setStep(1);
      setOtp("");
      setMessage("");
      setError("");
    } else {
      setStep(2);
      setNewPassword("");
      setConfirmPassword("");
      setMessage("");
      setError("");
    }
  }

  return (
    <AuthLayout
      title="Secure your account."
      description="We'll help you get back into your Smart City account."
      icon="🔐"
    >
      <button
        type="button"
        onClick={handleBack}
        className="mb-8 text-sm text-slate-500 hover:text-blue-600"
      >
        ← Back
      </button>

      {/* STEP 1 */}
      {step === 1 && (
        <>
          <h1 className="text-3xl font-bold text-slate-900">
            Forgot Password?
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Enter your email and we'll send you a 6-digit OTP.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSendOTP}
            className="mt-8 space-y-5"
          >
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        </>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <>
          <h1 className="text-3xl font-bold text-slate-900">
            Verify OTP
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Enter the 6-digit OTP sent to:
          </p>

          <p className="mt-1 text-sm font-semibold text-blue-600">
            {email}
          </p>

          {message && (
            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600">
              {message}
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form
            onSubmit={handleVerifyOTP}
            className="mt-8 space-y-5"
          >
            <Input
              label="6-Digit OTP"
              name="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter OTP"
              value={otp}
              onChange={(event) => {
                const value = event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 6);

                setOtp(value);
                setError("");
              }}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        </>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <>
          <h1 className="text-3xl font-bold text-slate-900">
            Create New Password
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Enter your new password below.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {message && (
            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600">
              {message}
            </div>
          )}

          <form
            onSubmit={handleResetPassword}
            className="mt-8 space-y-5"
          >
            <Input
              label="New Password"
              name="newPassword"
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                setError("");
              }}
              required
            />

            <Input
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setError("");
              }}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Updating..." : "Reset Password"}
            </button>
          </form>
        </>
      )}

      <p className="mt-6 text-center text-sm text-slate-500">
        Remember your password?{" "}
        <button
          type="button"
          onClick={() => onNavigate("login")}
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          Login
        </button>
      </p>
    </AuthLayout>
  );
}

export default ForgotPasswordPage;