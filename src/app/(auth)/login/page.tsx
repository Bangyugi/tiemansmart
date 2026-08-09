"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Eye, EyeOff, ArrowRight, Lock, User, Leaf, Zap, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ identity?: string; password?: string }>({});
  const [mounted, setMounted] = useState(false);

  // Fade-in animation when page loads
  useEffect(() => {
    setMounted(true);
  }, []);

  const validate = () => {
    const newErrors: { identity?: string; password?: string } = {};
    if (!identity.trim()) {
      newErrors.identity = "Vui lòng nhập Email hoặc Số điện thoại";
    } else if (identity.includes("@") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity)) {
      newErrors.identity = "Email không đúng định dạng";
    }
    if (!password) {
      newErrors.password = "Vui lòng nhập mật khẩu";
    } else if (password.length < 8) {
      newErrors.password = "Mật khẩu phải từ 8 ký tự trở lên";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    // Simulate API authentication call
    setTimeout(() => {
      setLoading(false);
      // For demonstration, redirect to customer dashboard
      router.push("/customer");
    }, 1500);
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-background-custom font-sans antialiased overflow-x-hidden selection:bg-primary-fixed selection:text-on-primary-fixed-variant">
      {/* Left Side: Visual & Brand Content */}
      <motion.section 
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="hidden md:flex relative w-1/2 h-screen overflow-hidden"
      >
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-[2000ms] hover:scale-105" 
          style={{
            backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBbkLZFgqVGybuveO7SF9PQTDoEBy1RN_LeLaUK9Y7BmzTzoNZpugg39E6oXGokK6ZD1ot4JA0m6dbP1Q0qkrAr5tXY9J66G50tX6ClwdYrkcWEfoqNdFhmj7qrkL7jKhUXBg2wgq0yEviaCzEE_9VVrM0liu2BxPTAVkMo7-ruj6uUouMCZOTZqjihBTCNH5ufupOl_Hdl4RvZTWt3DFh9ZZtC0msBiUdpC70eQDMjNP-pgRRPGQcLmQ')"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent"></div>
        </div>
        
        <div className="relative z-10 flex flex-col justify-between h-full p-16 text-on-primary-container">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bento-shadow bg-surface-container-lowest flex items-center justify-center border-2 border-primary-fixed">
              <Leaf className="w-7 h-7 text-primary fill-primary/10" />
            </div>
            <span className="font-sans font-bold text-2xl tracking-tight text-white">Tiệm Ăn Smart</span>
          </div>

          <div className="animate-float">
            <h1 className="font-sans text-5xl font-bold leading-tight mb-6 text-white drop-shadow-sm">
              Năng lượng sạch cho ngày làm việc bứt phá.
            </h1>
            <p className="font-sans text-lg text-primary-fixed max-w-md opacity-90">
              Giải pháp bữa trưa thông minh giúp tối ưu hiệu suất và duy trì sức khỏe cho nhân viên văn phòng hiện đại.
            </p>
          </div>

          <div className="flex gap-8 text-white/90 text-sm font-semibold">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md py-2 px-4 rounded-full border border-white/10">
              <Leaf className="w-4 h-4 text-primary-fixed fill-primary-fixed" />
              Nguyên liệu tươi sạch
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md py-2 px-4 rounded-full border border-white/10">
              <Zap className="w-4 h-4 text-primary-fixed fill-primary-fixed" />
              Giao hàng siêu tốc
            </div>
          </div>
        </div>
      </motion.section>

      {/* Right Side: Login Form */}
      <section className="w-full md:w-1/2 min-h-screen bg-surface-container-lowest flex items-center justify-center p-6 md:p-16">
        <div 
          className={`w-full max-w-md transition-all duration-700 transform ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          {/* Mobile Logo */}
          <div className="md:hidden flex flex-col items-center mb-10">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-white mb-3 shadow-md shadow-primary/20">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-primary">Tiệm Ăn Smart</h2>
          </div>

          <div className="mb-8 text-center md:text-left">
            <h2 className="text-3xl font-bold text-on-surface mb-2 tracking-tight">Chào mừng trở lại!</h2>
            <p className="text-body-md text-on-surface-variant">Vui lòng đăng nhập để tiếp tục đặt bữa trưa của bạn.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Input Email/SĐT */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-on-surface-variant px-1" htmlFor="identity">
                Email hoặc Số điện thoại
              </label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                  <User className="w-5 h-5" />
                </span>
                <input
                  className={`w-full pl-12 pr-4 py-3.5 bg-surface-container-low border border-transparent focus:border-primary focus:ring-1 focus:ring-primary rounded-xl transition-all font-sans text-on-surface placeholder:text-outline-variant/60 outline-none ${
                    errors.identity ? "border-error-custom focus:border-error-custom focus:ring-error-custom" : ""
                  }`}
                  id="identity"
                  placeholder="name@company.com hoặc 090xxxxxxx"
                  type="text"
                  value={identity}
                  onChange={(e) => {
                    setIdentity(e.target.value);
                    if (errors.identity) setErrors((prev) => ({ ...prev, identity: undefined }));
                  }}
                />
              </div>
              {errors.identity && (
                <p className="text-xs text-error-custom px-1 font-medium">{errors.identity}</p>
              )}
            </div>

            {/* Input Mật khẩu */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="block text-sm font-medium text-on-surface-variant" htmlFor="password">
                  Mật khẩu
                </label>
                <Link href="#" className="text-xs font-semibold text-primary hover:underline transition-all">
                  Quên mật khẩu?
                </Link>
              </div>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  className={`w-full pl-12 pr-12 py-3.5 bg-surface-container-low border border-transparent focus:border-primary focus:ring-1 focus:ring-primary rounded-xl transition-all font-sans text-on-surface placeholder:text-outline-variant/60 outline-none ${
                    errors.password ? "border-error-custom focus:border-error-custom focus:ring-error-custom" : ""
                  }`}
                  id="password"
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                />
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-outline-variant hover:text-on-surface-variant transition-colors"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-error-custom px-1 font-medium">{errors.password}</p>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2 px-1 py-1">
              <input
                className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20 accent-primary"
                id="remember"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <label className="text-xs font-medium text-on-surface-variant cursor-pointer" htmlFor="remember">
                Ghi nhớ đăng nhập
              </label>
            </div>

            {/* Submit Button */}
            <button
              className="w-full py-4 bg-primary text-on-primary font-semibold rounded-xl bento-shadow hover:brightness-105 active:scale-[0.98] transition-all flex justify-center items-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  Đăng nhập
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Separator */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-outline-variant/30"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-wider">
              <span className="px-4 bg-surface-container-lowest text-on-surface-variant">hoặc</span>
            </div>
          </div>

          {/* Google Login */}
          <div className="space-y-4">
            <button className="w-full py-3.5 border border-outline-variant/40 rounded-xl flex items-center justify-center gap-3 hover:bg-surface-container-low active:scale-[0.98] transition-all font-medium text-on-surface">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
              </svg>
              Đăng nhập với Google
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-on-surface-variant">
            Chưa có tài khoản?{" "}
            <Link className="text-primary font-bold hover:underline transition-colors" href="/register">
              Tạo tài khoản mới
            </Link>
          </p>

          {/* Support Footer */}
          <div className="mt-12 flex justify-center gap-6 text-xs text-outline">
            <Link className="hover:text-on-surface transition-colors" href="#">Điều khoản</Link>
            <Link className="hover:text-on-surface transition-colors" href="#">Bảo mật</Link>
            <Link className="hover:text-on-surface transition-colors" href="#">Hỗ trợ</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
