"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let hasHydratedBefore = false;

/**
 * Animates client-side route transitions across public pages while keeping
 * initial SSR first paint immediate, ensuring cross-route #hash links land cleanly,
 * and clearing transforms so fixed hero backdrops retain viewport positioning.
 */
export default function PublicTemplate({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const rawHash = window.location.hash.slice(1);
    let targetId = rawHash;
    try {
      targetId = decodeURIComponent(rawHash);
    } catch {
      targetId = rawHash;
    }
    if (!targetId) return;

    let rafId = 0;

    const alignToHash = () => {
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return false;
      rafId = window.requestAnimationFrame(() => {
        targetEl.scrollIntoView({ block: "start", behavior: "auto" });
      });
      return true;
    };

    if (alignToHash()) {
      return () => window.cancelAnimationFrame(rafId);
    }

    const surface = containerRef.current;
    if (!surface || typeof MutationObserver === "undefined") return;

    const observer = new MutationObserver(() => {
      if (alignToHash()) {
        observer.disconnect();
      }
    });
    observer.observe(surface, { childList: true, subtree: true });
    const stopTimer = window.setTimeout(() => observer.disconnect(), 2000);

    return () => {
      observer.disconnect();
      window.clearTimeout(stopTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useGSAP(
    () => {
      const isRouteSwitch = hasHydratedBefore;
      hasHydratedBefore = true;

      if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return;
      }

      gsap.registerPlugin(useGSAP, ScrollTrigger);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!isRouteSwitch || window.location.hash) {
          return;
        }

        const surface = containerRef.current?.querySelector("[data-page-surface]");
        const bar = containerRef.current?.querySelector("[data-route-bar]");

        if (bar) {
          gsap
            .timeline()
            .fromTo(
              bar,
              { scaleX: 0, opacity: 1 },
              { scaleX: 1, opacity: 1, duration: 0.2, ease: "power2.out" }
            )
            .to(bar, {
              opacity: 0,
              duration: 0.14,
              ease: "power2.in",
              clearProps: "transform,opacity",
            });
        }

        if (surface) {
          gsap.fromTo(
            surface,
            { y: 12, opacity: 0.72 },
            {
              y: 0,
              opacity: 1,
              duration: 0.26,
              ease: "power2.out",
              clearProps: "transform,opacity",
              onComplete: () => {
                ScrollTrigger.refresh();
              },
            }
          );
        }
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} data-page-transition="" className="relative">
      <div
        data-route-bar=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left scale-x-0 bg-brand-maroon opacity-0"
      />
      <div data-page-surface="">{children}</div>
    </div>
  );
}
