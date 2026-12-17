"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

interface LumaDatePickerProps {
  id: string;
  value: string; // YYYY-MM-DD
  disabled?: boolean;
  onChange: (nextDate: string) => void;
}

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const SHORT_MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const SHORT_DAYS_SUN_FIRST = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const WEEKDAY_HEADERS_MON_FIRST = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function parseIsoDate(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return new Date(2026, 11, 18);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatIndonesianShort(iso: string): string {
  const d = parseIsoDate(iso);
  const dayName = SHORT_DAYS_SUN_FIRST[d.getDay()];
  const dayNum = String(d.getDate()).padStart(2, "0");
  const monthName = SHORT_MONTHS_ID[d.getMonth()];
  return `${dayName}, ${dayNum} ${monthName} ${d.getFullYear()}`;
}

export function LumaDatePicker({
  id,
  value,
  disabled = false,
  onChange,
}: LumaDatePickerProps) {
  const [open, setOpen] = useState(false);
  const initialDate = useMemo(() => parseIsoDate(value), [value]);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogId = useId();

  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    if (disabled) return;
    if (!open) {
      const parsed = parseIsoDate(value);
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
    setOpen((prev) => !prev);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (dayNumber: number) => {
    const nextIso = toIsoDate(new Date(viewYear, viewMonth, dayNumber));
    onChange(nextIso);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleSelectToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onChange(toIsoDate(now));
    setOpen(false);
    triggerRef.current?.focus();
  };

  // Build Monday-first calendar grid
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7; // 0 = Monday ... 6 = Sunday
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        onClick={handleToggle}
        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
          open
            ? "border-[#232C4A] bg-white text-[#232C4A]"
            : "border-[#C9BFA6] bg-[#FCF8EE] text-[#232C4A] hover:border-[#AE7003] hover:bg-[#FDF3D8]/60"
        } disabled:opacity-50`}
      >
        <span className="truncate font-mono text-[11.5px]">
          {formatIndonesianShort(value)}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          fill="none"
          className="h-4 w-4 shrink-0 text-[#8C5800]"
        >
          <rect
            x="2"
            y="3.5"
            width="14"
            height="12.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M2 7.5H16M5.5 2V4.5M12.5 2V4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open && (
        <div
          id={dialogId}
          role="dialog"
          aria-modal="false"
          aria-label="Pilih tanggal wawancara"
          className="absolute left-0 z-40 mt-2 w-[288px] max-w-[calc(100vw-2rem)] rounded-[10px] border border-[#E6DEC8] bg-white p-3.5 shadow-[0_14px_34px_rgba(35,44,74,0.16)] sm:right-0 sm:left-auto"
        >
          {/* Month / Year Navigation */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan sebelumnya"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E6DEC8] bg-[#FCF8EE] font-mono text-xs font-bold text-[#232C4A] transition-colors hover:border-[#AE7003] hover:bg-[#F3D69C]/60"
            >
              &lt;
            </button>

            <p className="font-heading text-sm font-bold text-[#232C4A]">
              {MONTH_NAMES_ID[viewMonth]} {viewYear}
            </p>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan berikutnya"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E6DEC8] bg-[#FCF8EE] font-mono text-xs font-bold text-[#232C4A] transition-colors hover:border-[#AE7003] hover:bg-[#F3D69C]/60"
            >
              &gt;
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1.5 grid grid-cols-7 text-center">
            {WEEKDAY_HEADERS_MON_FIRST.map((day, idx) => (
              <span
                key={day}
                className={`py-1 font-mono text-[10px] font-semibold ${
                  idx >= 5 ? "text-[#8C5800]" : "text-[#4F566F]"
                }`}
              >
                {day}
              </span>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((dayNum, idx) => {
              if (dayNum === null) {
                return <span key={`empty-${idx}`} aria-hidden="true" />;
              }

              const cellIso = toIsoDate(new Date(viewYear, viewMonth, dayNum));
              const isSelected = cellIso === value;
              const isToday = cellIso === todayIso;
              const isWeekend = idx % 7 >= 5;

              return (
                <button
                  key={cellIso}
                  type="button"
                  onClick={() => handleSelectDay(dayNum)}
                  aria-label={`${dayNum} ${MONTH_NAMES_ID[viewMonth]} ${viewYear}`}
                  aria-pressed={isSelected}
                  className={`flex h-9 w-full items-center justify-center rounded-md font-mono text-xs transition-colors ${
                    isSelected
                      ? "bg-[#232C4A] font-bold text-white"
                      : isToday
                      ? "border-[1.5px] border-[#AE7003] bg-[#FDF3D8] font-bold text-[#232C4A] hover:bg-[#F3D69C]"
                      : isWeekend
                      ? "font-medium text-[#4F566F] hover:bg-[#FCF8EE]"
                      : "font-medium text-[#232C4A] hover:bg-[#F3D69C]/65"
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          {/* Footer Quick Actions */}
          <div className="mt-3 flex items-center justify-between border-t border-[#E6DEC8] pt-2.5">
            <button
              type="button"
              onClick={handleSelectToday}
              className="inline-flex min-h-[36px] items-center rounded-md px-2.5 text-xs font-semibold text-[#8C5800] transition-colors hover:bg-[#FDF3D8]"
            >
              Hari ini
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="inline-flex min-h-[36px] items-center rounded-md border border-[#E6DEC8] bg-[#FCF8EE] px-3 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]/50"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
