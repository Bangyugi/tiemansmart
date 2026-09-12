"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown 
} from "lucide-react";

interface MonthPickerProps {
  value: string; // YYYY-MM
  onChange: (monthStr: string) => void;
  label?: string;
  showQuickNav?: boolean;
  align?: "left" | "right";
  className?: string;
}

const VI_MONTHS = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", 
  "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", 
  "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
];

const VI_MONTHS_SHORT = [
  "Thg 1", "Thg 2", "Thg 3", "Thg 4", 
  "Thg 5", "Thg 6", "Thg 7", "Thg 8", 
  "Thg 9", "Thg 10", "Thg 11", "Thg 12"
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function MonthPicker({
  value,
  onChange,
  label = "Tháng:",
  showQuickNav = true,
  align = "left",
  className = "",
}: MonthPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse YYYY-MM
  const parseYearMonth = (val: string) => {
    const parts = (val || "").split("-").map(Number);
    const now = new Date();
    const year = parts[0] && !isNaN(parts[0]) ? parts[0] : now.getFullYear();
    const month = parts[1] && !isNaN(parts[1]) ? parts[1] - 1 : now.getMonth();
    return { year, month };
  };

  const current = parseYearMonth(value);
  const [viewYear, setViewYear] = useState<number>(current.year);
  const [prevValue, setPrevValue] = useState<string>(value);

  if (value !== prevValue) {
    setPrevValue(value);
    setViewYear(parseYearMonth(value).year);
  }

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handlePrevMonth = () => {
    let y = current.year;
    let m = current.month - 1;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
    onChange(`${y}-${pad(m + 1)}`);
  };

  const handleNextMonth = () => {
    let y = current.year;
    let m = current.month + 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
    onChange(`${y}-${pad(m + 1)}`);
  };

  const handleSelectMonth = (monthIndex: number) => {
    onChange(`${viewYear}-${pad(monthIndex + 1)}`);
    setIsOpen(false);
  };

  const handleSelectCurrentMonth = () => {
    const now = new Date();
    onChange(`${now.getFullYear()}-${pad(now.getMonth() + 1)}`);
    setIsOpen(false);
  };

  const currentNow = new Date();
  const currentMonthStr = `${currentNow.getFullYear()}-${pad(currentNow.getMonth() + 1)}`;
  const isSelectedCurrent = value === currentMonthStr;

  return (
    <div ref={containerRef} className={`relative inline-flex items-center gap-1.5 ${className}`}>
      
      {/* Quick Step Prev Button */}
      {showQuickNav && (
        <button
          type="button"
          onClick={handlePrevMonth}
          className="p-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:text-primary transition-all active:scale-95 cursor-pointer"
          title="Lùi 1 tháng"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      {/* Main Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border transition-all cursor-pointer select-none ${
          isOpen
            ? "bg-surface-container-highest border-primary text-primary ring-2 ring-primary/20 shadow-sm"
            : "bg-surface-container-low hover:bg-surface-container border-outline-variant/30 text-on-surface hover:border-outline-variant/60"
        }`}
      >
        <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <CalendarIcon className="w-4 h-4" />
        </div>

        <div className="flex flex-col text-left">
          {label && (
            <span className="text-[10px] font-bold text-outline leading-tight uppercase tracking-wider">
              {label}
            </span>
          )}
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs font-black text-on-surface">
              {VI_MONTHS[current.month]} / {current.year}
            </span>
            {isSelectedCurrent && (
              <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary font-bold text-[10px] leading-none">
                Tháng này
              </span>
            )}
          </div>
        </div>

        <ChevronDown 
          className={`w-3.5 h-3.5 text-outline ml-1 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`} 
        />
      </button>

      {/* Quick Step Next Button */}
      {showQuickNav && (
        <button
          type="button"
          onClick={handleNextMonth}
          className="p-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:text-primary transition-all active:scale-95 cursor-pointer"
          title="Tới 1 tháng"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Chọn tháng"
          className={`absolute top-full mt-2 z-50 w-72 bg-white rounded-2xl border border-outline-variant/20 shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-150 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {/* Year navigation */}
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/15">
            <button
              type="button"
              onClick={() => setViewYear((y) => y - 1)}
              className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              title="Năm trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-black text-on-surface">
              Năm {viewYear}
            </span>

            <button
              type="button"
              onClick={() => setViewYear((y) => y + 1)}
              className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              title="Năm sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick preset */}
          <div className="py-2 border-b border-outline-variant/15">
            <button
              type="button"
              onClick={handleSelectCurrentMonth}
              className="w-full py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-xs font-bold text-primary transition-colors cursor-pointer text-center"
            >
              Chọn Tháng Hiện Tại
            </button>
          </div>

          {/* 12 Months Grid */}
          <div className="grid grid-cols-3 gap-2 pt-3">
            {VI_MONTHS_SHORT.map((mShort, idx) => {
              const isSelected = current.year === viewYear && current.month === idx;
              const isNow = currentNow.getFullYear() === viewYear && currentNow.getMonth() === idx;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectMonth(idx)}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary text-white shadow-md shadow-primary/30 scale-105"
                      : isNow
                      ? "bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20"
                      : "text-on-surface hover:bg-surface-container hover:text-primary"
                  }`}
                >
                  {mShort}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex justify-end pt-3 mt-3 border-t border-outline-variant/15 text-[11px]">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-outline hover:text-on-surface font-bold px-2 py-1 rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
