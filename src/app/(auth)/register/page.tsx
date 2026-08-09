"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Eye, EyeOff, ArrowRight, Lock, Mail, User, Phone, Search, Building2, Loader2 } from "lucide-react";
import { getPartnerCompanies, signUpWithEmail } from "@/app/actions/auth";
import { toast } from "@/lib/toast";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [companySearch, setCompanySearch] = useState("");
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [selectedCompanyName, setSelectedCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shake, setShake] = useState(false);
  const [serverError, setServerError] = useState("");

  // Errors state
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    company?: string;
    password?: string;
  }>({});

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    getPartnerCompanies().then((res) => {
      setCompanies(res);
    });
    
    // Close dropdown on outside click
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filtered companies based on input search
  const filteredCompanies = companies.filter((c) =>
    c.name.toLowerCase().includes(companySearch.toLowerCase())
  );

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { percent: 0, text: "Yêu cầu tối thiểu 8 ký tự kèm chữ số", color: "bg-surface-container" };
    let strength = 0;
    if (password.length >= 8) strength += 40;
    if (/[0-9]/.test(password)) strength += 30;
    if (/[A-Z]/.test(password)) strength += 30;

    if (strength === 0) return { percent: 0, text: "Mật khẩu quá ngắn", color: "bg-surface-container" };
    if (strength < 70) return { percent: 40, text: "Mật khẩu Yếu. Hãy thêm số hoặc chữ in hoa.", color: "bg-secondary" };
    if (strength < 100) return { percent: 70, text: "Mật khẩu Khá tốt", color: "bg-primary-fixed-dim" };
    return { percent: 100, text: "Mật khẩu Rất mạnh!", color: "bg-primary" };
  };

  const strength = getPasswordStrength();

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!fullName.trim()) newErrors.fullName = "Vui lòng nhập họ và tên";
    
    if (!email.trim()) {
      newErrors.email = "Vui lòng nhập Email công việc";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Email không đúng định dạng";
    }

    if (!phone.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại";
    } else if (!/^(0[3|5|7|8|9])+([0-9]{8})$/.test(phone.replace(/\s+/g, ""))) {
      newErrors.phone = "Số điện thoại Việt Nam không hợp lệ (ví dụ: 0901234567)";
    }

    if (!selectedCompanyId) {
      newErrors.company = "Vui lòng chọn doanh nghiệp đối tác";
    }

    if (!password) {
      newErrors.password = "Vui lòng đặt mật khẩu";
    } else if (password.length < 8) {
      newErrors.password = "Mật khẩu phải từ 8 ký tự";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      // Trigger error shake animation
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    setLoading(true);
    setServerError("");

    const res = await signUpWithEmail({
      fullName,
      email,
      phone,
      companyId: selectedCompanyId,
      password,
    });

    setLoading(false);

    if (res.error) {
      setServerError(res.error);
      setShake(true);
      setTimeout(() => setShake(false), 400);
    } else {
      toast.success("Đăng ký tài khoản thành công!", "Vui lòng đăng nhập để tiếp tục.");
      router.push("/login");
    }
  };

  return (
    <main className="h-screen w-full max-h-screen flex bg-background-custom font-sans antialiased overflow-hidden selection:bg-primary-fixed selection:text-on-primary-fixed-variant">
      {/* Left Side: Brand Imagery */}
      <section className="hidden lg:flex lg:w-1/2 h-full relative overflow-hidden bg-primary-container">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-[2000ms] hover:scale-105" 
          style={{
            backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCJSkjpg5jrzfaxzF3q-sY2VmPBP1tMeoX9YrCCCY2nNPu0vRtH-Jx5c8XnEuPjZenh9urkVU2edHTcIpbSxUFiugcoy-Lc_AjxT2VYGkNPZaNYI4bM6No5n3U_F2kKsUjlVFvz92-qT3oE9MV0zQ84gCzwy7BGDILIVbL3T0y799LiaWv5mpAHTKrIXpnip5FIIDLtTc_tusggsLca1CWu3_DuU4kVabGmX9aEkhH_ZIc7jSdPEqfF3w')"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-transparent to-transparent z-10"></div>
        </div>
        
        <div className="relative z-20 p-8 lg:p-12 mt-auto text-white flex flex-col justify-end h-full">
          <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-3 drop-shadow-sm">
            Nâng tầm bữa trưa nơi công sở.
          </h1>
          <p className="text-base opacity-90 max-w-md mb-6">
            Tham gia Tiệm Ăn Smart để trải nghiệm những bữa ăn lành mạnh được chuẩn bị chu đáo và giao tận văn phòng của bạn.
          </p>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
              <div className="w-9 h-9 rounded-full border-2 border-white bg-slate-200 overflow-hidden shadow-sm">
                <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDXu7hV01KFul_seN0wJ-FJx8XwnkLf6l_TLdUde7X2FWr5gZmikrZDRB7BN1KcPvZxUoxni6zUX5SXtsNIhNhpmpiwf_mZ2EBEp7AbZlzLcSuFX-_zl-YIS2OpdnfpvZZPJwIWtWyXRzl_xiuHiwjP1q480L5e4gr-ksoUlSk_FH6FnoCh3d6d6yLh37zP3ST62zJPTYymsTj9Td0tCcK8CeTomn8ju-cv7W9JmMRdX8nO35dqozs2vw" alt="User 1" />
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-white bg-slate-200 overflow-hidden shadow-sm">
                <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB_9xVUH361-UwskFMnQpPVOrJk4zbSN-k5S_qv6v92bMN9BrFBrKFR8rwWG7D4_e9L8Q__kGzUhvDZmFX1Yb40cKaBY1jXUSbnsX--dFIzoxLiy2sIPjRqrqX4in7z_fjoTSO_O1JXpf5DuILNMvgb9I4Ui2SBesJKtwDpm_Z1pXEjQtn3jAwsII8lXb6nlZxhdLGwqEaJ8aOBZ6loAPXfYsV00Z2ML5uPZO8wSeLlkCyATJY0XNsz8w" alt="User 2" />
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-white bg-slate-200 overflow-hidden shadow-sm">
                <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzAkn-0P3ILycDiuBE2mJPPxYWK8SGctSmWoD9TBL8-EzkJQhGqE9B6xNSAVLxcqsMFoSbHzfGg2og7_fNLGjjBeHzUvK1LmhnVfJnNhx8unuE5fzqx4_iDgO9wkKtLCDFu39szPzyOvq2yH-J5LkK22anGqwMMEnBxdWt6DqHlvgs7yiuGbzVPTwg2CLs8QVcOXqrVmbjAqORbHqJGHXpI7OSCXhC03q8f5gZ-lK7eMqGIrM_IRTYwg" alt="User 3" />
              </div>
            </div>
            <span className="text-xs font-semibold text-primary-fixed">Được tin dùng bởi hơn 500+ nhân sự văn phòng</span>
          </div>
        </div>
      </section>

      {/* Right Side: Registration Form */}
      <section className="w-full lg:w-1/2 h-full flex items-center justify-center p-3 md:p-6 bg-surface overflow-hidden">
        <div 
          className={`w-full max-w-md transition-all duration-700 transform ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          } ${shake ? "animate-shake" : ""}`}
        >
          {/* Brand Identity */}
          <div className="mb-3 text-center lg:text-left">
            <div className="flex items-center gap-2 justify-center lg:justify-start mb-1.5">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-md shadow-primary/20">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-primary tracking-tight">Tiệm Ăn Smart</span>
            </div>
            <h2 className="text-xl font-bold text-on-surface mb-0.5">Tạo tài khoản mới</h2>
            <p className="text-xs text-on-surface-variant">Bắt đầu hành trình đặt cơm trưa thông minh ngay hôm nay.</p>
          </div>

          {/* Registration Card */}
          <div className="bg-surface-container-lowest bento-shadow p-4 md:p-5 rounded-2xl border border-surface-container">
            {serverError && (
              <div className="mb-3 p-2.5 bg-error-custom/10 border border-error-custom/20 text-error-custom text-xs rounded-xl text-center font-medium">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-on-surface-variant px-0.5" htmlFor="fullName">
                  Họ và Tên
                </label>
                <div className="relative group">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    className={`w-full bg-surface-container-low border border-transparent focus:border-primary focus:ring-1 focus:ring-primary rounded-xl py-2 pl-9 pr-3 outline-none transition-all text-xs text-on-surface placeholder:text-outline-variant/60 ${
                      errors.fullName ? "border-error-custom" : ""
                    }`}
                    id="fullName"
                    placeholder="Nguyễn Văn A"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                  />
                </div>
                {errors.fullName && (
                  <p className="text-[11px] text-error-custom px-0.5 font-medium">{errors.fullName}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-on-surface-variant px-0.5" htmlFor="email">
                  Email Công việc
                </label>
                <div className="relative group">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    className={`w-full bg-surface-container-low border border-transparent focus:border-primary focus:ring-1 focus:ring-primary rounded-xl py-2 pl-9 pr-3 outline-none transition-all text-xs text-on-surface placeholder:text-outline-variant/60 ${
                      errors.email ? "border-error-custom" : ""
                    }`}
                    id="email"
                    placeholder="email@congty.com"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                  />
                </div>
                {errors.email && (
                  <p className="text-[11px] text-error-custom px-0.5 font-medium">{errors.email}</p>
                )}
              </div>

              {/* Company Searchable Select */}
              <div className="space-y-1 relative" ref={dropdownRef}>
                <label className="block text-xs font-medium text-on-surface-variant px-0.5" htmlFor="company">
                  Doanh nghiệp Đối tác
                </label>
                <div className="relative group">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <input
                    className={`w-full bg-surface-container-low border border-transparent focus:border-primary focus:ring-1 focus:ring-primary rounded-xl py-2 pl-9 pr-9 outline-none transition-all text-xs text-on-surface placeholder:text-outline-variant/60 ${
                      errors.company ? "border-error-custom" : ""
                    }`}
                    id="companyInput"
                    placeholder={selectedCompanyName || "Tìm kiếm doanh nghiệp..."}
                    type="text"
                    value={companySearch}
                    onChange={(e) => {
                      setCompanySearch(e.target.value);
                      setShowDropdown(true);
                      if (errors.company) setErrors((prev) => ({ ...prev, company: undefined }));
                    }}
                    onFocus={() => setShowDropdown(true)}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline-variant">
                    <Search className="w-4 h-4" />
                  </span>
                </div>

                {/* Dropdown Options */}
                {showDropdown && (
                  <div className="absolute top-full left-0 w-full mt-1 bg-white border border-surface-container rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="p-1 max-h-36 overflow-y-auto">
                      {filteredCompanies.length > 0 ? (
                        filteredCompanies.map((c) => (
                          <button
                            key={c.id}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-primary-container/10 transition-colors text-xs text-on-surface font-medium flex items-center justify-between ${
                              selectedCompanyId === c.id ? "bg-primary-container/5 text-primary" : ""
                            }`}
                            type="button"
                            onClick={() => {
                              setSelectedCompanyId(c.id);
                              setSelectedCompanyName(c.name);
                              setCompanySearch("");
                              setShowDropdown(false);
                            }}
                          >
                            {c.name}
                            {selectedCompanyId === c.id && (
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                            )}
                          </button>
                        ))
                      ) : (
                        <p className="text-xs text-outline p-2 text-center">Không tìm thấy doanh nghiệp đối tác</p>
                      )}
                    </div>
                  </div>
                )}
                {errors.company && (
                  <p className="text-[11px] text-error-custom px-0.5 font-medium">{errors.company}</p>
                )}
              </div>

              {/* Phone Number */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-on-surface-variant px-0.5" htmlFor="phone">
                  Số điện thoại
                </label>
                <div className="flex gap-1.5">
                  <div className="bg-surface-container-low rounded-xl px-2.5 flex items-center gap-1 border border-transparent">
                    <span className="text-xs font-semibold text-on-surface-variant">+84</span>
                  </div>
                  <div className="relative group flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input
                      className={`w-full bg-surface-container-low border border-transparent focus:border-primary focus:ring-1 focus:ring-primary rounded-xl py-2 pl-9 pr-3 outline-none transition-all text-xs text-on-surface placeholder:text-outline-variant/60 ${
                        errors.phone ? "border-error-custom" : ""
                      }`}
                      id="phone"
                      placeholder="901234567"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                    />
                  </div>
                </div>
                {errors.phone && (
                  <p className="text-[11px] text-error-custom px-0.5 font-medium">{errors.phone}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-on-surface-variant px-0.5" htmlFor="password">
                  Mật khẩu
                </label>
                <div className="relative group">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    className={`w-full bg-surface-container-low border border-transparent focus:border-primary focus:ring-1 focus:ring-primary rounded-xl py-2 pl-9 pr-9 outline-none transition-all text-xs text-on-surface placeholder:text-outline-variant/60 ${
                      errors.password ? "border-error-custom" : ""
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline-variant hover:text-on-surface-variant transition-colors"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                
                {/* Strength indicator */}
                <div className="h-1 w-full bg-surface-container rounded-full mt-1 overflow-hidden flex">
                  <div 
                    className={`h-full transition-all duration-500 ease-in-out ${strength.color}`} 
                    style={{ width: `${strength.percent}%` }}
                  />
                </div>
                <p className={`text-[10px] mt-0.5 font-medium ${
                  strength.percent === 0 ? "text-on-surface-variant" : 
                  strength.percent === 40 ? "text-secondary" : 
                  strength.percent === 70 ? "text-primary-fixed-dim" : "text-primary"
                }`}>
                  {strength.text}
                </p>
                {errors.password && (
                  <p className="text-[11px] text-error-custom px-0.5 font-medium">{errors.password}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                className="w-full bg-primary text-white py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.98] transition-all shadow-md shadow-primary/20 mt-3 disabled:opacity-75 disabled:cursor-not-allowed"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang thiết lập...
                  </>
                ) : (
                  <>
                    Hoàn tất đăng ký
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 py-1">
                <div className="h-px flex-1 bg-surface-container"></div>
                <span className="text-[10px] text-on-surface-variant px-1">Đã có tài khoản?</span>
                <div className="h-px flex-1 bg-surface-container"></div>
              </div>

              <Link 
                className="w-full text-center block font-semibold text-xs text-primary hover:underline transition-colors" 
                href="/login"
              >
                Đăng nhập vào Tiệm Ăn Smart
              </Link>
            </form>
          </div>

          {/* Footer Terms */}
          <p className="mt-3 text-center text-[10px] text-on-surface-variant max-w-xs mx-auto leading-tight">
            Bằng việc tạo tài khoản, bạn đồng ý với các{" "}
            <Link className="text-primary hover:underline" href="#">Điều khoản Dịch vụ</Link> và{" "}
            <Link className="text-primary hover:underline" href="#">Chính sách Bảo mật</Link> của chúng tôi.
          </p>
        </div>
      </section>
    </main>
  );
}
