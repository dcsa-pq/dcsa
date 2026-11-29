"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_HERO_VIDEO_MOBILE_URL, DEFAULT_HERO_VIDEO_URL } from "@/lib/cms/hero-video";

function matches(query: string): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(query).matches
    : false;
}

function isDataSaverEnabled(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

/**
 * Muted, looping hero backdrop video.
 * - Renders the high-priority poster photograph first so initial paint and LCP
 *   are not blocked by video buffering.
 * - Defers streaming the video until after initial page load, respects reduced-motion
 *   and Data Saver preferences, and pauses automatically when scrolled out of view.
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
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl || matches("(prefers-reduced-motion: reduce)") || isDataSaverEnabled()) {
      return;
    }

    let cancelled = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;
    let started = false;
    let inView = true;

    const targetSrc =
      videoUrl === DEFAULT_HERO_VIDEO_URL && matches("(max-width: 768px)")
        ? DEFAULT_HERO_VIDEO_MOBILE_URL
        : videoUrl;

    const startStream = () => {
      if (cancelled || started) return;
      started = true;
      window.removeEventListener("load", onLoad);
      if (fallbackTimer) clearTimeout(fallbackTimer);

      video.src = targetSrc;
      if (inView) {
        video.play()?.catch(() => {});
      }
    };

    const onLoad = () => {
      // Yield a frame after load so poster paint and critical hydration settle first.
      setTimeout(startStream, 80);
    };

    const heroContainer = video.closest("section") ?? video;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          inView = entry.isIntersecting;
          if (!started) return;
          if (inView) {
            video.play()?.catch(() => {});
          } else {
            video.pause();
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(heroContainer);
    }

    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
      // Cap wait if a third-party image or resource stalls window.load.
      fallbackTimer = setTimeout(startStream, 1200);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      observer?.disconnect();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [videoUrl]);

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
          muted
          loop
          playsInline
          autoPlay
          preload="none"
          aria-hidden="true"
          onCanPlay={() => setReady(true)}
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
