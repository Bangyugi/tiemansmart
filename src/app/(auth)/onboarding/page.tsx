"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Building2, Phone, ArrowRight, Loader2, Leaf, Search, Check } from "lucide-react";
import { getPartnerCompanies, completeOnboarding } from "@/app/actions/auth";

export default function OnboardingPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [selectedCompanyName, setSelectedCompanyName] = useState("");
  const [companySearch, setCompanySearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingCompanies, setFetchingCompanies] = useState(true);
  const [error, setError] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getPartnerCompanies()
      .then((res) => {
        if (res && res.length > 0) {
          setCompanies(res);
        } else {
          // Fallback partner companies if DB empty
          setCompanies([
            { id: "comp-fpt", name: "FPT Software" },
            { id: "comp-viettel", name: "Viettel Telecom" },
            { id: "comp-vng", name: "VNG Corporation" },
            { id: "comp-techglobal", name: "TechGlobal Solutions" },
          ]);
        }
      })
      .catch((err) => {
        console.error("Failed to load companies:", err);
      })
      .finally(() => {
        setFetchingCompanies(false);
      });

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCompanies = companies.filter((c) =>
    c.name.toLowerCase().includes(companySearch.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setError("Vui lòng nhập số điện thoại chính chủ.");
      return;
    }
    if (!/^(0[3|5|7|8|9])+([0-9]{8})$/.test(phone.replace(/\s+/g, ""))) {
      setError("Số điện thoại Việt Nam không hợp lệ (ví dụ: 0901234567).");
      return;
    }
    if (!selectedCompanyId) {
      setError("Vui lòng chọn doanh nghiệp đối tác.");
      return;
    }

    setLoading(true);
    setError("");

    const res = await completeOnboarding({ phone, companyId: selectedCompanyId });
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.redirectUrl) {
      router.push(res.redirectUrl);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background-custom p-4 font-sans antialiased">
      <div className="w-full max-w-md bg-surface-container-lowest bento-shadow p-6 md:p-8 rounded-3xl border border-surface-container">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white mb-3 shadow-md shadow-primary/20">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-on-surface tracking-tight">Hoàn thiện thông tin</h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Chào mừng bạn! Vui lòng chọn công ty và bổ sung số điện thoại để tiếp tục đặt bữa trưa.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error-custom/10 border border-error-custom/20 text-error-custom text-xs rounded-xl text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Custom Select / Searchable Dropdown for Partner Company */}
          <div className="space-y-1 relative" ref={dropdownRef}>
            <label className="block text-xs font-medium text-on-surface-variant px-1" htmlFor="companyInput">
              Doanh nghiệp Đối tác
            </label>
            <div className="relative group">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                <Building2 className="w-4 h-4" />
              </span>
              <input
                id="companyInput"
                type="text"
                readOnly={false}
                placeholder={selectedCompanyName || "Tìm kiếm hoặc chọn doanh nghiệp..."}
                value={companySearch}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => {
                  setCompanySearch(e.target.value);
                  setShowDropdown(true);
                }}
                className="w-full bg-surface-container-low border border-transparent focus:border-primary rounded-xl py-2.5 pl-10 pr-10 outline-none text-xs text-on-surface placeholder:text-on-surface-variant font-medium transition-all"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none">
                {fetchingCompanies ? (
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </span>
            </div>

            {/* Dropdown Options List */}
            {showDropdown && (
              <div className="absolute top-full left-0 w-full mt-1 bg-surface-container-lowest border border-surface-container rounded-2xl shadow-xl z-50 overflow-hidden">
                <div className="p-1.5 max-h-48 overflow-y-auto">
                  {filteredCompanies.length > 0 ? (
                    filteredCompanies.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedCompanyId(c.id);
                          setSelectedCompanyName(c.name);
                          setCompanySearch("");
                          setShowDropdown(false);
                          if (error) setError("");
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl hover:bg-primary-container/10 transition-colors text-xs text-on-surface font-medium flex items-center justify-between cursor-pointer ${
                          selectedCompanyId === c.id ? "bg-primary-container/10 text-primary font-bold" : ""
                        }`}
                      >
                        <span>{c.name}</span>
                        {selectedCompanyId === c.id && <Check className="w-4 h-4 text-primary" />}
                      </button>
                    ))
                  ) : (
                    <p className="text-xs text-outline-variant p-3 text-center">
                      Không tìm thấy doanh nghiệp đối tác
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Selected Company Tag */}
          {selectedCompanyName && (
            <div className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-xl text-primary text-xs flex items-center justify-between">
              <span className="font-semibold">Đã chọn: {selectedCompanyName}</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCompanyId("");
                  setSelectedCompanyName("");
                }}
                className="text-[11px] underline hover:text-primary-container"
              >
                Đổi
              </button>
            </div>
          )}

          {/* Phone Input */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-on-surface-variant px-1" htmlFor="phone">
              Số điện thoại chính chủ
            </label>
            <div className="relative group">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
                <Phone className="w-4 h-4" />
              </span>
              <input
                id="phone"
                type="tel"
                placeholder="0901234567"
                className="w-full bg-surface-container-low border border-transparent focus:border-primary rounded-xl py-2.5 pl-10 pr-4 text-xs text-on-surface outline-none transition-all font-sans"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all bento-shadow disabled:opacity-75 cursor-pointer mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang lưu thông tin...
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
