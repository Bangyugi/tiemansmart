"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown 
} from "lucide-react";

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (dateStr: string) => void;
  label?: string;
  placeholder?: string;
  showQuickNav?: boolean; // Show < > step buttons beside main trigger
  showPresets?: boolean;  // Show Hôm nay, Ngày mai, Hôm qua
  align?: "left" | "right";
  className?: string;
}

// Helpers
const pad = (n: number) => String(n).padStart(2, "0");

export const formatToYMD = (date: Date): string => {
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  return `${y}-${m}-${d}`;
};

export const parseYMD = (str: string): Date => {
  if (!str) return new Date();
  const parts = str.split("-").map(Number);
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date();
};

const VI_DAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const VI_MONTHS = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", 
  "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", 
  "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
];

export const formatVietnameseDate = (dateStr: string) => {
  const d = parseYMD(dateStr);
  const dayName = VI_DAYS[d.getDay()];
  const day = pad(d.getDate());
  const month = pad(d.getMonth() + 1);
  const year = d.getFullYear();

  const todayStr = formatToYMD(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatToYMD(tomorrow);

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatToYMD(yesterday);

  let relativeTag = "";
  if (dateStr === todayStr) relativeTag = "Hôm nay";
  else if (dateStr === tomorrowStr) relativeTag = "Ngày mai";
  else if (dateStr === yesterdayStr) relativeTag = "Hôm qua";

  return {
    fullDisplay: `${dayName}, ${day}/${month}/${year}`,
    shortDisplay: `${day}/${month}/${year}`,
    dayName,
    day,
    month,
    year,
    relativeTag,
  };
};

export default function DatePicker({
  value,
  onChange,
  label = "Ngày phục vụ:",
  showQuickNav = true,
  showPresets = true,
  align = "left",
  className = "",
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse current date value
  const selectedDateObj = parseYMD(value || formatToYMD(new Date()));
  
  // Custom navigation state while viewing calendar
  const [customView, setCustomView] = useState<{ year: number; month: number } | null>(null);

  const viewYear = customView?.year ?? selectedDateObj.getFullYear();
  const viewMonth = customView?.month ?? selectedDateObj.getMonth();

  // Reset custom view when closing or opening
  const toggleOpen = () => {
    if (!isOpen) {
      const d = parseYMD(value);
      setCustomView({ year: d.getFullYear(), month: d.getMonth() });
    }
    setIsOpen((prev) => !prev);
  };

  // Handle click outside to close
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

  // Handle Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Navigation handlers
  const handlePrevDay = () => {
    const d = parseYMD(value);
    d.setDate(d.getDate() - 1);
    const newDate = formatToYMD(d);
    setCustomView({ year: d.getFullYear(), month: d.getMonth() });
    onChange(newDate);
  };

  const handleNextDay = () => {
    const d = parseYMD(value);
    d.setDate(d.getDate() + 1);
    const newDate = formatToYMD(d);
    setCustomView({ year: d.getFullYear(), month: d.getMonth() });
    onChange(newDate);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setCustomView({ year: viewYear - 1, month: 11 });
    } else {
      setCustomView({ year: viewYear, month: viewMonth - 1 });
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setCustomView({ year: viewYear + 1, month: 0 });
    } else {
      setCustomView({ year: viewYear, month: viewMonth + 1 });
    }
  };

  const handleSelectPreset = (daysOffset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const ymd = formatToYMD(d);
    setCustomView({ year: d.getFullYear(), month: d.getMonth() });
    onChange(ymd);
    setIsOpen(false);
  };

  const handleSelectDate = (ymd: string) => {
    const d = parseYMD(ymd);
    setCustomView({ year: d.getFullYear(), month: d.getMonth() });
    onChange(ymd);
    setIsOpen(false);
  };

  // Build Calendar Grid (Monday-first: 1..6, 0)
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 is Sunday, 1 is Monday...
  // Convert to Monday=0, ..., Sunday=6
  const startOffset = (firstDayOfWeek + 6) % 7;

  // Previous month trailing days
  const prevMonthDaysCount = new Date(viewYear, viewMonth, 0).getDate();
  const prevMonthDays: Array<{ ymd: string; day: number; isCurrentMonth: boolean }> = [];
  for (let i = startOffset - 1; i >= 0; i--) {
    const dayNum = prevMonthDaysCount - i;
    const prevMonthDate = new Date(viewYear, viewMonth - 1, dayNum);
    prevMonthDays.push({
      ymd: formatToYMD(prevMonthDate),
      day: dayNum,
      isCurrentMonth: false,
    });
  }

  // Current month days
  const currentMonthDays: Array<{ ymd: string; day: number; isCurrentMonth: boolean }> = [];
  for (let i = 1; i <= daysInMonth; i++) {
    const currentDate = new Date(viewYear, viewMonth, i);
    currentMonthDays.push({
      ymd: formatToYMD(currentDate),
      day: i,
      isCurrentMonth: true,
    });
  }

  // Next month leading days to complete grid (total cells multiple of 7, usually 35 or 42)
  const totalSlotsSoFar = prevMonthDays.length + currentMonthDays.length;
  const remainingSlots = (7 - (totalSlotsSoFar % 7)) % 7;
  const nextMonthDays: Array<{ ymd: string; day: number; isCurrentMonth: boolean }> = [];
  for (let i = 1; i <= remainingSlots; i++) {
    const nextMonthDate = new Date(viewYear, viewMonth + 1, i);
    nextMonthDays.push({
      ymd: formatToYMD(nextMonthDate),
      day: i,
      isCurrentMonth: false,
    });
  }

  const allCalendarDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays];

  const todayStr = formatToYMD(new Date());
  const formattedInfo = formatVietnameseDate(value);

  // Generate Year options (Current year - 5 to + 5)
  const currentYearNow = new Date().getFullYear();
  const yearOptions = Array.from({ length: 11 }, (_, i) => currentYearNow - 5 + i);

  return (
    <div ref={containerRef} className={`relative inline-flex items-center gap-1.5 ${className}`}>
      
      {/* Quick Step Prev Button */}
      {showQuickNav && (
        <button
          type="button"
          onClick={handlePrevDay}
          className="p-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:text-primary transition-all active:scale-95 cursor-pointer h-[46px] w-[38px] flex items-center justify-center"
          title="Lùi 1 ngày"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      {/* Main Trigger Button */}
      <button
        type="button"
        onClick={toggleOpen}
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border transition-all cursor-pointer select-none h-[46px] ${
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
              {formattedInfo.shortDisplay}
            </span>
            {formattedInfo.relativeTag && (
              <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary font-bold text-[10px] leading-none">
                {formattedInfo.relativeTag}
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
          onClick={handleNextDay}
          className="p-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:text-primary transition-all active:scale-95 cursor-pointer h-[46px] w-[38px] flex items-center justify-center"
          title="Tới 1 ngày"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Modern Dropdown Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Chọn ngày phục vụ"
          className={`absolute top-full mt-2 z-50 w-76 sm:w-84 bg-white rounded-2xl border border-outline-variant/20 shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-150 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {/* Header Controls: Month/Year switcher */}
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/15">
            <div className="flex items-center gap-1.5">
              {/* Month Selector */}
              <select
                value={viewMonth}
                onChange={(e) => setCustomView({ year: viewYear, month: Number(e.target.value) })}
                className="bg-surface-container-low text-xs font-bold text-on-surface px-2.5 py-1.5 rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                {VI_MONTHS.map((m, idx) => (
                  <option key={idx} value={idx}>
                    {m}
                  </option>
                ))}
              </select>

              {/* Year Selector */}
              <select
                value={viewYear}
                onChange={(e) => setCustomView({ year: Number(e.target.value), month: viewMonth })}
                className="bg-surface-container-low text-xs font-bold text-on-surface px-2 py-1.5 rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Prev / Next Month Buttons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                title="Tháng trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                title="Tháng sau"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Presets */}
          {showPresets && (
            <div className="grid grid-cols-3 gap-1.5 py-2.5 border-b border-outline-variant/15">
              <button
                type="button"
                onClick={() => handleSelectPreset(-1)}
                className="px-2 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container text-[11px] font-bold text-on-surface-variant hover:text-primary transition-colors cursor-pointer text-center"
              >
                Hôm qua
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset(0)}
                className="px-2 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-[11px] font-bold text-primary transition-colors cursor-pointer text-center"
              >
                Hôm nay
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset(1)}
                className="px-2 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container text-[11px] font-bold text-on-surface-variant hover:text-primary transition-colors cursor-pointer text-center"
              >
                Ngày mai
              </button>
            </div>
          )}

          {/* Weekday Headers (Monday first) */}
          <div className="grid grid-cols-7 gap-1 py-2 text-center text-[11px] font-bold text-outline">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day, idx) => (
              <div key={idx} className={idx >= 5 ? "text-tertiary font-extrabold" : ""}>
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {allCalendarDays.map((item, idx) => {
              const isSelected = item.ymd === value;
              const isToday = item.ymd === todayStr;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectDate(item.ymd)}
                  className={`relative h-8 sm:h-9 w-full rounded-xl flex items-center justify-center text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary text-white font-black shadow-md shadow-primary/30 scale-105 z-10"
                      : isToday
                      ? "bg-primary/10 text-primary font-black border border-primary/30 hover:bg-primary/20"
                      : item.isCurrentMonth
                      ? "text-on-surface hover:bg-surface-container hover:text-primary"
                      : "text-outline/40 hover:bg-surface-container-low"
                  }`}
                >
                  <span>{item.day}</span>
                  {isToday && !isSelected && (
                    <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Popover Footer */}
          <div className="flex items-center justify-between pt-3 mt-2 border-t border-outline-variant/15 text-[11px]">
            <span className="text-on-surface-variant font-medium">
              Đang chọn: <strong className="text-primary font-bold">{formattedInfo.fullDisplay}</strong>
            </span>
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
