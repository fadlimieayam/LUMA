"use client";

import { useEffect, useId, useRef, useState } from "react";

interface LumaTimePickerProps {
  id: string;
  value: string; // e.g. "09:00 - 09:45 WIB"
  disabled?: boolean;
  onChange: (nextTimeRange: string) => void;
}

const QUICK_STARTS = ["09:00", "10:30", "13:30", "15:00"];
const DURATION_OPTIONS = [30, 45, 60, 90];

function parseRange(value: string): {
  startH: number;
  startM: number;
  endH: number;
  endM: number;
} {
  const match = /(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/.exec(value);
  if (match) {
    return {
      startH: Math.min(23, Math.max(0, Number(match[1]))),
      startM: Math.min(59, Math.max(0, Number(match[2]))),
      endH: Math.min(23, Math.max(0, Number(match[3]))),
      endM: Math.min(59, Math.max(0, Number(match[4]))),
    };
  }
  return { startH: 9, startM: 0, endH: 9, endM: 45 };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatRange(
  startH: number,
  startM: number,
  endH: number,
  endM: number
): string {
  return `${pad2(startH)}:${pad2(startM)} - ${pad2(endH)}:${pad2(endM)} WIB`;
}

function addMinutes(
  hour: number,
  minute: number,
  delta: number
): { h: number; m: number } {
  const total = Math.min(23 * 60 + 59, Math.max(0, hour * 60 + minute + delta));
  return { h: Math.floor(total / 60), m: total % 60 };
}

export function LumaTimePicker({
  id,
  value,
  disabled = false,
  onChange,
}: LumaTimePickerProps) {
  const [open, setOpen] = useState(false);
  const initial = parseRange(value);

  const [startH, setStartH] = useState(pad2(initial.startH));
  const [startM, setStartM] = useState(pad2(initial.startM));
  const [endH, setEndH] = useState(pad2(initial.endH));
  const [endM, setEndM] = useState(pad2(initial.endM));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogId = useId();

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

  const syncFromProp = () => {
    const parsed = parseRange(value);
    setStartH(pad2(parsed.startH));
    setStartM(pad2(parsed.startM));
    setEndH(pad2(parsed.endH));
    setEndM(pad2(parsed.endM));
    setErrorMsg(null);
  };

  const handleToggle = () => {
    if (disabled) return;
    if (!open) syncFromProp();
    setOpen((prev) => !prev);
  };

  const clampNum = (raw: string, max: number): number => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return 0;
    return Math.min(max, Math.max(0, Number(digits)));
  };

  const commitIfValid = (
    sh: number,
    sm: number,
    eh: number,
    em: number,
    closeAfter = false
  ) => {
    const startTotal = sh * 60 + sm;
    const endTotal = eh * 60 + em;
    if (endTotal <= startTotal) {
      setErrorMsg("Jam selesai harus lebih akhir dari jam mulai.");
      return;
    }
    setErrorMsg(null);
    onChange(formatRange(sh, sm, eh, em));
    if (closeAfter) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleApply = () => {
    const sh = clampNum(startH, 23);
    const sm = clampNum(startM, 59);
    const eh = clampNum(endH, 23);
    const em = clampNum(endM, 59);
    setStartH(pad2(sh));
    setStartM(pad2(sm));
    setEndH(pad2(eh));
    setEndM(pad2(em));
    commitIfValid(sh, sm, eh, em, true);
  };

  const handleDurationPreset = (minutes: number) => {
    const sh = clampNum(startH, 23);
    const sm = clampNum(startM, 59);
    const end = addMinutes(sh, sm, minutes);
    setStartH(pad2(sh));
    setStartM(pad2(sm));
    setEndH(pad2(end.h));
    setEndM(pad2(end.m));
    commitIfValid(sh, sm, end.h, end.m, false);
  };

  const handleQuickStart = (hhmm: string) => {
    const [hStr, mStr] = hhmm.split(":");
    const sh = Number(hStr);
    const sm = Number(mStr);
    const end = addMinutes(sh, sm, 45);
    setStartH(pad2(sh));
    setStartM(pad2(sm));
    setEndH(pad2(end.h));
    setEndM(pad2(end.m));
    commitIfValid(sh, sm, end.h, end.m, false);
  };

  const adjustTime = (
    target: "start" | "end",
    deltaMinutes: number
  ) => {
    const sh = clampNum(startH, 23);
    const sm = clampNum(startM, 59);
    const eh = clampNum(endH, 23);
    const em = clampNum(endM, 59);

    if (target === "start") {
      const nextStart = addMinutes(sh, sm, deltaMinutes);
      const currentDur = Math.max(15, eh * 60 + em - (sh * 60 + sm));
      const nextEnd = addMinutes(nextStart.h, nextStart.m, currentDur);
      setStartH(pad2(nextStart.h));
      setStartM(pad2(nextStart.m));
      setEndH(pad2(nextEnd.h));
      setEndM(pad2(nextEnd.m));
      commitIfValid(nextStart.h, nextStart.m, nextEnd.h, nextEnd.m, false);
    } else {
      const nextEnd = addMinutes(eh, em, deltaMinutes);
      setEndH(pad2(nextEnd.h));
      setEndM(pad2(nextEnd.m));
      commitIfValid(sh, sm, nextEnd.h, nextEnd.m, false);
    }
  };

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
        <span className="truncate font-mono text-[11.5px]">{value}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          fill="none"
          className="h-4 w-4 shrink-0 text-[#8C5800]"
        >
          <circle
            cx="9"
            cy="9"
            r="6.75"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M9 5.5V9.25L11.5 10.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          id={dialogId}
          role="dialog"
          aria-modal="false"
          aria-label="Atur jam wawancara secara bebas"
          className="absolute left-0 z-40 mt-2 w-[296px] max-w-[calc(100vw-2rem)] rounded-[10px] border border-[#E6DEC8] bg-white p-4 shadow-[0_14px_34px_rgba(35,44,74,0.16)] sm:right-0 sm:left-auto"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="font-heading text-sm font-bold text-[#232C4A]">
              Atur Jam Wawancara
            </p>
            <span className="font-mono text-[11px] font-semibold text-[#8C5800]">
              WIB (24 Jam)
            </span>
          </div>

          {/* Free Start & End Time Inputs */}
          <div className="space-y-3">
            {/* Jam Mulai */}
            <div className="rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-2.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#4F566F]">
                  Jam Mulai
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => adjustTime("start", -15)}
                    aria-label="Kurangi 15 menit jam mulai"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#C9BFA6] bg-white font-mono text-xs font-bold text-[#232C4A] hover:bg-[#F3D69C]/60"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTime("start", 15)}
                    aria-label="Tambah 15 menit jam mulai"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#C9BFA6] bg-white font-mono text-xs font-bold text-[#232C4A] hover:bg-[#F3D69C]/60"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  aria-label="Jam mulai (00 sampai 23)"
                  value={startH}
                  onChange={(e) => {
                    setStartH(e.target.value.replace(/\D/g, "").slice(0, 2));
                    setErrorMsg(null);
                  }}
                  onBlur={() => setStartH(pad2(clampNum(startH, 23)))}
                  className="h-10 w-full rounded-md border border-[#C9BFA6] bg-white text-center font-mono text-sm font-bold text-[#232C4A]"
                />
                <span className="font-mono text-sm font-bold text-[#4F566F]">
                  :
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  aria-label="Menit mulai (00 sampai 59)"
                  value={startM}
                  onChange={(e) => {
                    setStartM(e.target.value.replace(/\D/g, "").slice(0, 2));
                    setErrorMsg(null);
                  }}
                  onBlur={() => setStartM(pad2(clampNum(startM, 59)))}
                  className="h-10 w-full rounded-md border border-[#C9BFA6] bg-white text-center font-mono text-sm font-bold text-[#232C4A]"
                />
              </div>
            </div>

            {/* Jam Selesai */}
            <div className="rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-2.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#4F566F]">
                  Jam Selesai
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => adjustTime("end", -15)}
                    aria-label="Kurangi 15 menit jam selesai"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#C9BFA6] bg-white font-mono text-xs font-bold text-[#232C4A] hover:bg-[#F3D69C]/60"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTime("end", 15)}
                    aria-label="Tambah 15 menit jam selesai"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#C9BFA6] bg-white font-mono text-xs font-bold text-[#232C4A] hover:bg-[#F3D69C]/60"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  aria-label="Jam selesai (00 sampai 23)"
                  value={endH}
                  onChange={(e) => {
                    setEndH(e.target.value.replace(/\D/g, "").slice(0, 2));
                    setErrorMsg(null);
                  }}
                  onBlur={() => setEndH(pad2(clampNum(endH, 23)))}
                  className="h-10 w-full rounded-md border border-[#C9BFA6] bg-white text-center font-mono text-sm font-bold text-[#232C4A]"
                />
                <span className="font-mono text-sm font-bold text-[#4F566F]">
                  :
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  aria-label="Menit selesai (00 sampai 59)"
                  value={endM}
                  onChange={(e) => {
                    setEndM(e.target.value.replace(/\D/g, "").slice(0, 2));
                    setErrorMsg(null);
                  }}
                  onBlur={() => setEndM(pad2(clampNum(endM, 59)))}
                  className="h-10 w-full rounded-md border border-[#C9BFA6] bg-white text-center font-mono text-sm font-bold text-[#232C4A]"
                />
              </div>
            </div>
          </div>

          {/* Quick Duration Shortcuts */}
          <div className="mt-3">
            <p className="mb-1.5 text-[11px] font-semibold text-[#4F566F]">
              Durasi Cepat
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {DURATION_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleDurationPreset(mins)}
                  className="min-h-[34px] rounded border border-[#E6DEC8] bg-[#FCF8EE] font-mono text-[11px] font-semibold text-[#232C4A] transition-colors hover:border-[#AE7003] hover:bg-[#FDF3D8]"
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          {/* Quick Start Presets */}
          <div className="mt-3">
            <p className="mb-1.5 text-[11px] font-semibold text-[#4F566F]">
              Pintasan Jam Mulai
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {QUICK_STARTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleQuickStart(preset)}
                  className="min-h-[34px] rounded border border-[#E6DEC8] bg-white font-mono text-[11px] font-semibold text-[#232C4A] transition-colors hover:border-[#232C4A] hover:bg-[#ECEEF6]"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="mt-2.5 rounded border border-[#A62626] bg-[#FDF2F2] px-2.5 py-1.5 text-[11px] font-medium text-[#A62626]"
            >
              {errorMsg}
            </p>
          )}

          {/* Footer Actions */}
          <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-[#E6DEC8] pt-3">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="inline-flex min-h-[38px] items-center rounded-md border border-[#E6DEC8] bg-[#FCF8EE] px-3 text-xs font-semibold text-[#232C4A] hover:bg-[#F3D69C]/50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex min-h-[38px] items-center rounded-md bg-[#232C4A] px-4 text-xs font-bold text-white hover:bg-[#33395B]"
            >
              Terapkan Jam
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
