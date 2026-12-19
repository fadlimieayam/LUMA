"use client";

import { CSSProperties, useEffect, useRef } from "react";

const VIDEO_SRC = "/media/hero-interview.mp4?v=3";

// Soft alpha-mask around the right-bottom video region:
// - Keeps 100% of the authentic desk & chair cast shadows intact from the video itself (zero double shadow).
// - Keeps the entire left/top canvas crisp vector SVG with exact RGB color parity (no CSS filter shift).
const VIDEO_MASK_STYLE: CSSProperties = {
  maskImage:
    "linear-gradient(to right, transparent 0%, transparent 26%, black 48%, black 100%), linear-gradient(to bottom, transparent 0%, transparent 20%, black 32%, black 100%)",
  maskComposite: "intersect",
  WebkitMaskImage:
    "linear-gradient(to right, transparent 0%, transparent 26%, black 48%, black 100%), linear-gradient(to bottom, transparent 0%, transparent 20%, black 32%, black 100%)",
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
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#F7DBA4]"
    >
      {/* Top-left organic honey wave: always anchored cleanly to top-left corner at any screen width */}
      <svg
        viewBox="0 0 560 360"
        fill="none"
        className="absolute top-0 left-0 h-[34%] w-auto max-w-[55vw]"
      >
        <path
          d="M0 0 H540 C435 122, 255 170, 132 238 C64 276, 22 314, 0 348 Z"
          fill="#F1CD85"
        />
      </svg>

      {/* Mobile-only bottom vector wave (video hidden on mobile) */}
      <svg
        viewBox="0 0 600 320"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[34%] w-full lg:hidden"
      >
        <path
          d="M0 120 C160 88, 320 156, 600 62 V320 H0 Z"
          fill="#EDC881"
        />
        <path
          d="M0 245 C220 198, 410 170, 600 132 V320 H0 Z"
          fill="#E1BA71"
          fillOpacity="0.45"
        />
      </svg>

      {/* Desktop Pixel-Locked Stage: SVG horizon curve shares the exact 1280x720 coordinate box as the video */}
      <div className="absolute right-0 bottom-0 hidden h-[630px] w-[1120px] lg:block xl:h-[720px] xl:w-[1280px] 2xl:h-[828px] 2xl:w-[1472px]">
        {/* Layer 1: Clean single-horizon SVG wave matching the exact unfiltered video floor curve (no competing shadow bands) */}
        <svg
          viewBox="0 0 1280 720"
          fill="none"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <path
            d="M-900 486 C-560 448, -220 446, 120 472 C290 486, 420 512, 550 510 C670 508, 760 472, 880 444 L1280 388 V720 H-900 Z"
            fill="#EDC881"
          />
        </svg>

        {/* Layer 2: Higgsfield 5.0s seamless looping video (100% authentic desk & chair shadows, zero color-shift filter) */}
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
          style={VIDEO_MASK_STYLE}
          className="absolute inset-0 block h-full w-full"
        />
      </div>
    </div>
  );
}
