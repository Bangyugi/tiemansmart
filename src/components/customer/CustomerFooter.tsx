"use client";

import React from "react";
import Link from "next/link";
import { 
  UtensilsCrossed, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  HeartHandshake, 
  Sparkles,
  ArrowUpRight
} from "lucide-react";

export function CustomerFooter() {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-14 pb-10 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TOP BRANDING & USP CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-12 border-b border-stone-800">
          
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-stone-800/60 border border-stone-700/50">
            <div className="w-12 h-12 rounded-xl bg-red-950/80 text-[#B5292F] flex items-center justify-center flex-shrink-0 border border-red-900/50">
              <ShieldCheck className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-white">Chuẩn Vệ Sinh An Toàn</h4>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                100% nguyên liệu tươi sạch chuẩn VietGAP, kiểm định nghiêm ngặt từ nông trại tới bàn ăn.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 rounded-2xl bg-stone-800/60 border border-stone-700/50">
            <div className="w-12 h-12 rounded-xl bg-amber-950/80 text-amber-500 flex items-center justify-center flex-shrink-0 border border-amber-900/50">
              <Clock className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-white">Giao Đúng Giờ Nghỉ Trưa</h4>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                Chốt đơn lúc 10:00 AM, cơm nóng hổi được giao tận bàn làm việc lúc 11:15 – 11:45 AM.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 rounded-2xl bg-stone-800/60 border border-stone-700/50">
            <div className="w-12 h-12 rounded-xl bg-emerald-950/80 text-emerald-500 flex items-center justify-center flex-shrink-0 border border-emerald-900/50">
              <HeartHandshake className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-white">Công Nợ Doanh Nghiệp</h4>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                Hạn mức ăn uống trả sau linh hoạt cho cán bộ nhân viên, đối soát minh bạch hàng tháng.
              </p>
            </div>
          </div>

        </div>

        {/* MAIN FOOTER LINKS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-12">
          
          {/* Column 1: Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#B5292F] to-[#8E1B20] text-white flex items-center justify-center shadow-md">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black tracking-tight text-white">
                  TIỆM ĂN <span className="text-[#B5292F]">SMART</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
                  Bếp Hoa Doanh Nghiệp
                </span>
              </div>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              Giải pháp đặt cơm trưa thông minh chuẩn vị nhà làm dành riêng cho các doanh nghiệp, tòa nhà văn phòng và tổ chức đối tác.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 text-emerald-400 text-[11px] font-bold border border-emerald-800/40">
                <Sparkles className="w-3 h-3" />
                Hệ thống Smart Office Dining
              </span>
            </div>
          </div>

          {/* Column 2: Service Hours */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">Khung Giờ Phục Vụ</h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li className="flex items-start justify-between border-b border-stone-800 pb-2">
                <span>Nhận đơn trong ngày:</span>
                <strong className="text-white font-mono">00:00 – 10:00 AM</strong>
              </li>
              <li className="flex items-start justify-between border-b border-stone-800 pb-2">
                <span>Khóa sổ bếp chuẩn bị:</span>
                <strong className="text-amber-400 font-mono">10:00 AM</strong>
              </li>
              <li className="flex items-start justify-between border-b border-stone-800 pb-2">
                <span>Khung giờ giao cơm:</span>
                <strong className="text-emerald-400 font-mono">11:15 – 11:45 AM</strong>
              </li>
              <li className="flex items-start justify-between">
                <span>Đặt trước theo tuần:</span>
                <strong className="text-stone-300">24/7</strong>
              </li>
            </ul>
          </div>

          {/* Column 3: Corporate Policy */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">Tiện Ích & Chính Sách</h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <span className="hover:text-white transition-colors cursor-pointer flex items-center gap-1">
                  Chính sách hạn mức công nợ tháng
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer flex items-center gap-1">
                  Quy định hủy đơn trước giờ cut-off
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer flex items-center gap-1">
                  Hướng dẫn thanh toán quét mã VietQR
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer flex items-center gap-1">
                  Tư vấn thực đơn dinh dưỡng AI
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </span>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Hotlines */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">Liên Hệ & Hỗ Trợ</h4>
            <div className="space-y-2.5 text-xs text-stone-400">
              <a 
                href="tel:0888151618" 
                className="flex items-center gap-2.5 p-2 rounded-xl bg-stone-800/80 hover:bg-stone-800 text-white font-semibold transition-colors border border-stone-700/50"
              >
                <div className="w-7 h-7 rounded-lg bg-red-900/60 text-red-400 flex items-center justify-center">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase">Hotline Bếp Trưởng</div>
                  <div className="text-xs font-black text-white font-mono">088.815.1618</div>
                </div>
              </a>

              <div className="flex items-start gap-2.5 text-stone-400 pt-1">
                <MapPin className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <span>Bếp trung tâm phục vụ các tòa nhà văn phòng đối tác tại Hà Nội</span>
              </div>

              <div className="flex items-center gap-2.5 text-stone-400">
                <Mail className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>cskh@tiemansmart.vn</span>
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM COPYRIGHT */}
        <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <p>© {new Date().getFullYear()} Tiệm Ăn Smart. Hệ thống Bếp Hoa Office Dining. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-white transition-colors cursor-pointer">Điều khoản dịch vụ</span>
            <span className="hover:text-white transition-colors cursor-pointer">Bảo mật thông tin</span>
            <span className="hover:text-white transition-colors cursor-pointer">Tiêu chuẩn an toàn thực phẩm</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
