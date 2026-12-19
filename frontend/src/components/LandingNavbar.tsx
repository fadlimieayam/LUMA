"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ActiveSection = "alur-kerja" | "kontrol-hitl" | null;

export function LandingNavbar() {
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<ActiveSection>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      setProgress(pct);
      setScrolled(scrollY > 12);

      const alurEl = document.getElementById("alur-kerja");
      const hitlEl = document.getElementById("kontrol-hitl");
      const vh = window.innerHeight;

      const nearBottom =
        docHeight > 0 && scrollY >= docHeight - 64;

      if (hitlEl && (nearBottom || hitlEl.getBoundingClientRect().top <= vh * 0.56)) {
        setActiveSection("kontrol-hitl");
      } else if (alurEl && alurEl.getBoundingClientRect().top <= vh * 0.48) {
        setActiveSection("alur-kerja");
      } else {
        setActiveSection(null);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  const navLinkClass = (section: Exclude<ActiveSection, null>, hideOnXs = false) => {
    const isActive = activeSection === section;
    return `${
      hideOnXs ? "hidden sm:inline-flex" : "inline-flex"
    } relative min-h-[40px] items-center rounded-lg px-3 text-sm transition-colors sm:min-h-[44px] ${
      isActive
        ? "bg-[#FDF3D8]/90 font-bold text-[#232C4A] after:absolute after:right-3 after:bottom-1.5 after:left-3 after:h-[2px] after:rounded-full after:bg-[#AE7003]"
        : "font-medium text-[#232C4A] hover:bg-[#E6C17B]/55"
    }`;
  };

  return (
    <header
      className={`sticky top-0 z-30 border-b border-[#DFBE7B]/90 bg-[#F7DBA4]/95 backdrop-blur-xs transition-shadow duration-200 ${
        scrolled ? "shadow-[0_4px_18px_rgba(35,44,74,0.08)]" : ""
      }`}
    >
      <div className="mx-auto flex min-h-[64px] w-full max-w-[1560px] items-center justify-between gap-2 px-5 py-2.5 sm:min-h-[72px] sm:px-8 sm:py-3 lg:px-12 xl:px-16">
        <Link
          href="/"
          className="flex shrink-0 items-baseline rounded-md py-1 text-[#232C4A]"
        >
          <span className="font-heading text-2xl font-extrabold tracking-tight">
            LUMA
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama halaman depan"
          className="flex items-center gap-1.5 sm:gap-4"
        >
          <a
            href="#alur-kerja"
            aria-current={activeSection === "alur-kerja" ? "location" : undefined}
            className={navLinkClass("alur-kerja")}
          >
            Alur Kerja
          </a>
          <a
            href="#kontrol-hitl"
            aria-current={activeSection === "kontrol-hitl" ? "location" : undefined}
            className={navLinkClass("kontrol-hitl", true)}
          >
            Kontrol HITL
          </a>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg bg-[#232C4A] px-3.5 py-2 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(35,44,74,0.16)] transition-all hover:-translate-y-0.5 hover:bg-[#33395B] active:translate-y-0 active:bg-[#192038] sm:min-h-[44px] sm:px-5 sm:py-2.5"
          >
            Buka Dashboard
          </Link>
        </nav>
      </div>

      {/* Thin golden scroll progress bar flush at bottom of sticky navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] overflow-hidden bg-transparent"
      >
        <div
          style={{ transform: `scaleX(${progress})` }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#AE7003] via-[#E9AA03] to-[#E9AA03] will-change-transform"
        />
      </div>
    </header>
  );
}
