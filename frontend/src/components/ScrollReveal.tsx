"use client";

import { CSSProperties, ReactNode, useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "fade-up" | "hitl-focus" | "group";
  threshold?: number;
}

export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  variant = "fade-up",
  threshold = 0.14,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
            setVisible(true);
          } else if (!entry.isIntersecting) {
            // Reset only once fully outside the viewport so it replays cleanly without edge flicker
            setVisible(false);
          }
        }
      },
      {
        threshold: [0, threshold],
        rootMargin: "0px 0px -32px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const style =
    delayMs > 0
      ? ({ "--reveal-delay": `${delayMs}ms` } as CSSProperties)
      : undefined;

  return (
    <div
      ref={ref}
      data-reveal={variant}
      data-visible={visible ? "true" : "false"}
      style={style}
      className={className}
    >
      {children}
    </div>
  );
}
