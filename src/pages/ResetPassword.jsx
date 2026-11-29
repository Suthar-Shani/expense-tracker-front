import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, KeyRound, ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import financeBg from "../assets/images2.png";

function ResetPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      setMessage("Please enter your email address.");
      return;
    }

    setLoading(true);
    setMessage("");

    setTimeout(() => {
      setLoading(false);
      setMessage("If this email exists in our records, a reset link has been sent.");
    }, 1200);
  };

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-5xl min-h-[600px] overflow-hidden rounded-3xl bg-white shadow-2xl flex flex-col lg:flex-row border border-slate-200">
        {/* Left Visual Section */}
        <div className="hidden lg:block lg:w-1/2 relative overflow-hidden bg-slate-900">
          <img
            src={financeBg}
            alt="Finance dashboard"
            className="absolute inset-0 h-full w-full object-cover opacity-60"
          />

          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-slate-900/50 to-indigo-950/80" />

          <div className="absolute bottom-12 left-10 right-10 text-white">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold backdrop-blur-md">
              <ShieldCheck size={16} className="text-emerald-400" />
              Smart Financial Management
            </div>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
              Take control of
              <br />
              your financial future.
            </h2>

            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              Securely manage your finances, track expenses, and make smarter decisions with Expense Tracker .
            </p>
          </div>
        </div>

        {/* Right Form Section */}
        <section className="flex w-full flex-1 flex-col justify-between bg-white p-6 sm:p-10 lg:w-1/2 lg:p-12">
          {/* Header Brand */}
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-2.5 text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-base font-bold text-white shadow-md">
                E
              </span>
              <span className="text-base font-bold tracking-tight text-slate-900">
                Expense Tracker  Finance
              </span>
            </Link>
          </div>

          {/* Form */}
          <div className="mx-auto w-full max-w-sm py-8 sm:py-12">
            <div className="mb-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <KeyRound size={24} />
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Reset password
              </h1>

              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                Enter your registered email address and we'll send a password recovery link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setMessage("");
                    }}
                    placeholder="name@company.com"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              {/* Message */}
              {message && (
                <div
                  className="rounded-xl border border-indigo-100 bg-indigo-50/80 px-4 py-3 text-xs font-medium text-indigo-700"
                  role="status"
                >
                  {message}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Reset Link
                    <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-semibold text-slate-400 uppercase">OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <Link
              to="/login"
              className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-indigo-600"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            <ShieldCheck size={14} className="text-emerald-500" />
            SECURE ENCRYPTED CONNECTION
          </div>
        </section>
      </div>
    </main>
  );
}

export default ResetPassword;
