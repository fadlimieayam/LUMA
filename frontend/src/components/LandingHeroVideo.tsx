"use client";

import { CSSProperties, useEffect, useRef } from "react";

const VIDEO_SRC = "/media/hero-interview.mp4?v=3";

const STAGE_MASK_STYLE: CSSProperties = {
  maskImage:
    "linear-gradient(to right, transparent 0%, black 28%, black 100%), linear-gradient(to bottom, transparent 0%, black 22%, black 100%)",
  maskComposite: "intersect",
  WebkitMaskImage:
    "linear-gradient(to right, transparent 0%, black 28%, black 100%), linear-gradient(to bottom, transparent 0%, black 22%, black 100%)",
  WebkitMaskComposite: "source-in",
};

export function LandingHeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      if (mq.matches) {
        video.pause();
      } else {
        const playPromise = video.play();
        if (playPromise) {
          playPromise.catch(() => {
            // Autoplay fallback stays on first frame
          });
        }
      }
    };

    syncPreference();
    mq.addEventListener("change", syncPreference);
    return () => mq.removeEventListener("change", syncPreference);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#F8DCA6]"
    >
      {/* Layer 1: 100% razor-sharp static SVG vector waves matching exact Higgsfield palette across all viewports */}
      <svg
        viewBox="0 0 1920 1008"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <rect width="1920" height="1008" fill="#F8DCA6" />

        {/* Upper-left warm honey curve */}
        <path
          d="M0 0 H520 C420 118, 250 165, 130 232 C62 270, 22 308, 0 342 Z"
          fill="#F1CD85"
        />

        {/* Lower sweeping golden-cream wave matching the floor horizon */}
        <path
          d="M0 680 C240 645, 440 760, 760 755 C1060 750, 1340 695, 1640 635 C1775 608, 1860 596, 1920 592 V1008 H0 Z"
          fill="#EDC981"
        />

        {/* Subtle warm floor depth curve along the bottom edge */}
        <path
          d="M0 1008 L540 1008 C885 908, 1235 812, 1590 718 C1730 680, 1840 662, 1920 656 V1008 Z"
          fill="#E6BE75"
          fillOpacity="0.6"
        />
      </svg>

      {/* Layer 2 (Desktop only): Native-scale Higgsfield 5.0s seamless looping video flush right-bottom */}
      <div className="hidden lg:block">
        <div
          style={STAGE_MASK_STYLE}
          className="absolute right-0 bottom-0 h-[520px] w-[520px] overflow-hidden xl:h-[600px] xl:w-[620px] 2xl:h-[720px] 2xl:w-[760px]"
        >
          <video
            ref={videoRef}
            src={VIDEO_SRC}
            width={1280}
            height={720}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="absolute right-0 bottom-0 h-[630px] w-[1120px] max-w-none contrast-[1.03] saturate-[1.03] xl:h-[720px] xl:w-[1280px] 2xl:h-[828px] 2xl:w-[1472px]"
          />
        </div>
      </div>
    </div>
  );
}
