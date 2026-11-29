"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_HERO_VIDEO_MOBILE_URL, DEFAULT_HERO_VIDEO_URL } from "@/lib/cms/hero-video";

function matches(query: string): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(query).matches
    : false;
}

/**
 * Muted, looping hero backdrop video.
 * - Renders the high-priority poster photograph first so initial paint and LCP
 *   are not blocked by video buffering.
 * - Attaches the video source after initial page load with explicit DOM muted/
 *   playsInline properties for iOS Safari & mobile Chrome autoplay compatibility,
 *   retries once on touch if Low Power Mode defers autoplay, and pauses off-screen.
 */
export function HeroVideo({
  videoUrl,
  posterUrl,
  posterAlt,
}: {
  videoUrl: string;
  posterUrl: string;
  posterAlt: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!videoUrl || matches("(prefers-reduced-motion: reduce)")) {
      return;
    }

    let cancelled = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
    let delayTimer: ReturnType<typeof setTimeout> | undefined;

    const targetSrc =
      videoUrl === DEFAULT_HERO_VIDEO_URL && matches("(max-width: 768px)")
        ? DEFAULT_HERO_VIDEO_MOBILE_URL
        : videoUrl;

    const activate = () => {
      if (cancelled) return;
      window.removeEventListener("load", onLoad);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      setActiveSrc(targetSrc);
    };

    const onLoad = () => {
      delayTimer = setTimeout(activate, 60);
    };

    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
      fallbackTimer = setTimeout(activate, 1000);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (delayTimer) clearTimeout(delayTimer);
    };
  }, [videoUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeSrc) return;

    let inView = true;
    let observer: IntersectionObserver | undefined;
    let touchFallbackBound = false;
    let unlockFn: (() => void) | undefined;

    // Mobile Safari requires explicit DOM muted + defaultMuted + playsInline before play().
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    const attemptPlay = () => {
      if (!inView) return;
      video.muted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (touchFallbackBound) return;
          touchFallbackBound = true;
          unlockFn = () => {
            video.muted = true;
            video.play()?.catch(() => {});
          };
          window.addEventListener("touchstart", unlockFn, { passive: true, once: true });
          window.addEventListener("pointerdown", unlockFn, { passive: true, once: true });
        });
      }
    };

    const heroContainer = video.closest("section") ?? video;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          inView = entry.isIntersecting;
          if (inView) {
            attemptPlay();
          } else {
            video.pause();
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(heroContainer);
    }

    video.load();
    attemptPlay();

    return () => {
      observer?.disconnect();
      if (unlockFn) {
        window.removeEventListener("touchstart", unlockFn);
        window.removeEventListener("pointerdown", unlockFn);
      }
      video.pause();
    };
  }, [activeSrc]);

  return (
    <>
      <img
        src={posterUrl}
        alt={posterAlt}
        fetchPriority="high"
        decoding="sync"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      {videoUrl && !failed && (
        <video
          ref={videoRef}
          src={activeSrc ?? undefined}
          muted
          loop
          playsInline
          autoPlay
          preload={activeSrc ? "auto" : "none"}
          aria-hidden="true"
          onLoadedData={() => {
            const v = videoRef.current;
            if (v && v.paused) {
              v.muted = true;
              v.play()?.catch(() => {});
            }
          }}
          onPlaying={() => setReady(true)}
          onError={(e) => {
            if (e.currentTarget.getAttribute("src")) setFailed(true);
          }}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </>
  );
}
