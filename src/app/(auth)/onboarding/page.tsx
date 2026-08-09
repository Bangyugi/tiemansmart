"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Building2, Phone, ArrowRight, Loader2, Leaf } from "lucide-react";
import { getPartnerCompanies, completeOnboarding } from "@/app/actions/auth";

export default function OnboardingPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getPartnerCompanies().then((res) => {
      setCompanies(res);
      if (res.length > 0) setSelectedCompany(res[0].id);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setError("Vui lòng nhập số điện thoại chính chủ.");
      return;
    }
    if (!selectedCompany) {
      setError("Vui lòng chọn doanh nghiệp đối tác.");
      return;
    }

    setLoading(true);
    setError("");

    const res = await completeOnboarding({ phone, companyId: selectedCompany });
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.redirectUrl) {
      router.push(res.redirectUrl);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background-custom p-4 font-sans">
      <div className="w-full max-w-md bg-surface-container-lowest bento-shadow p-6 md:p-8 rounded-2xl border border-surface-container">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white mb-2 shadow-md shadow-primary/20">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-on-surface">Hoàn thiện thông tin</h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Chào mừng bạn! Vui lòng chọn công ty và bổ sung số điện thoại để tiếp tục đặt bữa trưa.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error-custom/10 border border-error-custom/20 text-error-custom text-xs rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-on-surface-variant" htmlFor="company">
              Doanh nghiệp Đối tác
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant">
                <Building2 className="w-4 h-4" />
              </span>
              <select
                id="company"
                className="w-full bg-surface-container-low border border-transparent focus:border-primary rounded-xl py-2.5 pl-9 pr-3 text-xs text-on-surface outline-none"
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-on-surface-variant" htmlFor="phone">
              Số điện thoại chính chủ
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant">
                <Phone className="w-4 h-4" />
              </span>
              <input
                id="phone"
                type="tel"
                placeholder="0901234567"
                className="w-full bg-surface-container-low border border-transparent focus:border-primary rounded-xl py-2.5 pl-9 pr-3 text-xs text-on-surface outline-none"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.98] transition-all shadow-md shadow-primary/20 disabled:opacity-75 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang lưu...
              </>
            ) : (
              <>
                Hoàn tất & Tiếp tục
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
