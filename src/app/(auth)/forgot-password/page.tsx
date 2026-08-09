"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, Loader2, CheckCircle2, Leaf } from "lucide-react";
import { forgotPasswordAction } from "@/app/actions/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Vui lòng nhập Email hợp lệ");
      return;
    }

    setLoading(true);
    setError("");

    const res = await forgotPasswordAction(email);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      setSuccess(true);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background-custom p-4 font-sans antialiased">
      <div className="w-full max-w-sm bg-surface-container-lowest bento-shadow p-6 md:p-8 rounded-3xl border border-surface-container">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white mb-3 shadow-md shadow-primary/20">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">Quên mật khẩu?</h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Nhập email tài khoản của bạn để nhận liên kết khôi phục mật khẩu.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error-custom/10 border border-error-custom/20 text-error-custom text-xs rounded-xl text-center font-medium">
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-2xl text-primary flex flex-col items-center">
              <CheckCircle2 className="w-10 h-10 mb-2" />
              <p className="text-xs font-semibold">Đã gửi email khôi phục!</p>
              <p className="text-[11px] text-on-surface-variant mt-1">
                Vui lòng kiểm tra hộp thư (bao gồm cả thư rác) và bấm vào liên kết để đặt lại mật khẩu.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại Đăng nhập
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-on-surface-variant px-1" htmlFor="email">
                Email tài khoản
              </label>
              <div className="relative group">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                  <Mail className="w-4.5 h-4.5" />
                </span>
                <input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-transparent focus:border-primary rounded-xl transition-all font-sans text-xs text-on-surface placeholder:text-outline-variant/60 outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary text-on-primary font-semibold text-xs rounded-xl bento-shadow hover:brightness-105 active:scale-[0.98] transition-all flex justify-center items-center gap-2 disabled:opacity-75"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang gửi email...
                </>
              ) : (
                "Gửi liên kết khôi phục"
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-1.5 text-xs text-on-surface-variant hover:text-primary transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Quay lại trang Đăng nhập
              </Link>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
