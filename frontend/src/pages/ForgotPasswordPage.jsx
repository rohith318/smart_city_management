import { useState } from "react";
import AuthLayout from "../components/AuthLayout";
import Input from "../components/Input";

import {
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../services/api";


function ForgotPasswordPage({ onNavigate }) {
  const [step, setStep] = useState("email");

  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    new_password: "",
  });

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");


  /* =========================
     HANDLE INPUT CHANGE
  ========================= */

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setMessage("");
  }


  /* =========================
     SEND OTP
  ========================= */

  async function handleSendOTP(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    const email = formData.email.trim();

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      /*
       * IMPORTANT:
       * Backend expects an object:
       *
       * {
       *   "email": "example@gmail.com"
       * }
       */

      const response = await forgotPassword({
        email: email,
      });

      setMessage(
        response?.message ||
          "OTP sent successfully."
      );

      setStep("otp");
    } catch (err) {
      setError(
        err.message ||
          "Unable to send OTP."
      );
    } finally {
      setLoading(false);
    }
  }


  /* =========================
     VERIFY OTP
  ========================= */

  async function handleVerifyOTP(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    const email = formData.email.trim();
    const otp = formData.otp.trim();

    if (!otp) {
      setError("Please enter the OTP.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError(
        "OTP must contain exactly 6 digits."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await verifyOTP({
        email: email,
        otp: otp,
      });

      setMessage(
        response?.message ||
          "OTP verified successfully."
      );

      setStep("password");
    } catch (err) {
      setError(
        err.message ||
          "Invalid OTP."
      );
    } finally {
      setLoading(false);
    }
  }


  /* =========================
     RESET PASSWORD
  ========================= */

  async function handleResetPassword(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    const email = formData.email.trim();

    const newPassword =
      formData.new_password;


    if (!newPassword) {
      setError(
        "Please enter a new password."
      );
      return;
    }


    if (newPassword.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }


    try {
      setLoading(true);

      const response = await resetPassword({
        email: email,
        new_password: newPassword,
      });

      setMessage(
        response?.message ||
          "Password reset successful."
      );

      setTimeout(() => {
        onNavigate("login");
      }, 1500);

    } catch (err) {
      setError(
        err.message ||
          "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  }


  /* =========================
     BACK BUTTON
  ========================= */

  function handleBack() {
    setError("");
    setMessage("");

    if (step === "email") {
      onNavigate("login");
      return;
    }

    if (step === "otp") {
      setStep("email");
      return;
    }

    if (step === "password") {
      setStep("otp");
    }
  }


  /* =========================
     PAGE TITLE
  ========================= */

  const title =
    step === "email"
      ? "Forgot Password?"
      : step === "otp"
      ? "Verify OTP"
      : "Reset Password";


  const description =
    step === "email"
      ? "Enter your email and we'll send you a 6-digit OTP."
      : step === "otp"
      ? "Enter the 6-digit OTP sent to your email."
      : "Enter your new password.";


  return (
    <AuthLayout
      title="Secure your account."
      description="Reset your Smart City account password securely."
      icon="🔐"
    >

      {/* =========================
          BACK
      ========================= */}

      <button
        type="button"
        onClick={handleBack}
        className="mb-8 text-sm text-slate-500 transition hover:text-blue-600"
      >
        ← Back
      </button>


      {/* =========================
          HEADING
      ========================= */}

      <h1 className="text-3xl font-bold text-slate-900">
        {title}
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        {description}
      </p>


      {/* =========================
          ERROR
      ========================= */}

      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 break-words">
          {error}
        </div>
      )}


      {/* =========================
          SUCCESS
      ========================= */}

      {message && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
          {message}
        </div>
      )}


      {/* =========================
          EMAIL STEP
      ========================= */}

      {step === "email" && (
        <form
          onSubmit={handleSendOTP}
          className="mt-8 space-y-5"
        >

          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />


          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Sending OTP..."
              : "Send OTP"}
          </button>

        </form>
      )}


      {/* =========================
          OTP STEP
      ========================= */}

      {step === "otp" && (
        <form
          onSubmit={handleVerifyOTP}
          className="mt-8 space-y-5"
        >

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              OTP
            </label>

            <input
              type="text"
              name="otp"
              value={formData.otp}
              onChange={handleChange}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
            />
          </div>


          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Verifying..."
              : "Verify OTP"}
          </button>


          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setStep("email");
              setError("");
              setMessage("");
            }}
            className="w-full text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
          >
            Change Email
          </button>

        </form>
      )}


      {/* =========================
          PASSWORD STEP
      ========================= */}

      {step === "password" && (
        <form
          onSubmit={handleResetPassword}
          className="mt-8 space-y-5"
        >

          <Input
            label="New Password"
            name="new_password"
            type="password"
            placeholder="Enter new password"
            value={formData.new_password}
            onChange={handleChange}
            required
          />


          <p className="text-xs text-slate-500">
            Password must contain at least 6 characters.
          </p>


          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Resetting..."
              : "Reset Password"}
          </button>

        </form>
      )}


      {/* =========================
          LOGIN LINK
      ========================= */}

      <p className="mt-6 text-center text-sm text-slate-500">
        Remember your password?{" "}

        <button
          type="button"
          onClick={() =>
            onNavigate("login")
          }
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          Login
        </button>
      </p>

    </AuthLayout>
  );
}


export default ForgotPasswordPage;