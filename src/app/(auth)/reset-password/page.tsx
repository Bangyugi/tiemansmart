"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, Leaf } from "lucide-react";
import { resetPasswordAction } from "@/app/actions/auth";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 8) {
      setError("Mật khẩu mới phải có ít nhất 8 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    setError("");

    const res = await resetPasswordAction(password);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background-custom p-4 font-sans antialiased">
      <div className="w-full max-w-sm bg-surface-container-lowest bento-shadow p-6 md:p-8 rounded-3xl border border-surface-container">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white mb-3 shadow-md shadow-primary/20">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">Đặt lại mật khẩu</h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Nhập mật khẩu mới cho tài khoản của bạn.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error-custom/10 border border-error-custom/20 text-error-custom text-xs rounded-xl text-center font-medium">
            {error}
          </div>
        )}

        {success ? (
          <div className="p-4 bg-primary/10 border border-primary/20 rounded-2xl text-primary flex flex-col items-center text-center">
            <CheckCircle2 className="w-10 h-10 mb-2" />
            <p className="text-xs font-semibold">Đổi mật khẩu thành công!</p>
            <p className="text-[11px] text-on-surface-variant mt-1">
              Đang chuyển hướng về trang Đăng nhập...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-on-surface-variant px-1" htmlFor="password">
                Mật khẩu mới
              </label>
              <div className="relative group">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-surface-container-low border border-transparent focus:border-primary rounded-xl transition-all font-sans text-xs text-on-surface outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline-variant hover:text-on-surface-variant"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-on-surface-variant px-1" htmlFor="confirmPassword">
                Xác nhận mật khẩu mới
              </label>
              <div className="relative group">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-surface-container-low border border-transparent focus:border-primary rounded-xl transition-all font-sans text-xs text-on-surface outline-none"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                  Đang cập nhật...
                </>
              ) : (
                "Cập nhật mật khẩu"
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
