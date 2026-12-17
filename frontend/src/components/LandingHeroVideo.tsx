"use client";

import { useEffect, useRef, useState } from "react";

export function LandingHeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      if (mq.matches) {
        video.pause();
        setIsPaused(true);
      } else {
        const playPromise = video.play();
        if (playPromise) {
          playPromise
            .then(() => setIsPaused(false))
            .catch(() => setIsPaused(true));
        }
      }
    };

    syncPreference();
    mq.addEventListener("change", syncPreference);
    return () => mq.removeEventListener("change", syncPreference);
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      const playPromise = video.play();
      if (playPromise) {
        playPromise
          .then(() => setIsPaused(false))
          .catch(() => setIsPaused(true));
      } else {
        setIsPaused(false);
      }
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-[#DFBE7B] bg-[#F3D69C] lg:rounded-none lg:border-0">
      <video
        ref={videoRef}
        src="/media/hero-interview.mp4"
        poster="/media/hero-interview-poster.jpg"
        width={1024}
        height={576}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-label="Animasi ilustrasi wawancara kerja HRD meninjau CV kandidat di meja kerja"
        className="block aspect-video w-full object-cover object-right"
      />

      {/* R-39: Pause control required for motion longer than 5 seconds */}
      <button
        type="button"
        onClick={togglePlayback}
        aria-pressed={isPaused}
        aria-label={
          isPaused
            ? "Putar animasi ilustrasi wawancara"
            : "Jeda animasi ilustrasi wawancara"
        }
        className="absolute right-3 bottom-3 z-20 inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#C9BFA6] bg-[#FFFFFF]/95 px-3.5 py-2 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#FCF8EE] active:bg-[#F3D69C]"
      >
        <span
          aria-hidden="true"
          className="inline-block font-mono text-[11px] font-bold text-[#8C5800]"
        >
          {isPaused ? "PLAY" : "PAUSE"}
        </span>
        <span>{isPaused ? "Putar animasi" : "Jeda animasi"}</span>
      </button>
    </div>
  );
}
