"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Client-side GSAP ScrollTrigger orchestrator for focal hero and BSIT lab depth
 * while keeping headings and sections immediately readable at full opacity.
 */
export function HomeScrollOrchestrator({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return;
      }

      gsap.registerPlugin(useGSAP, ScrollTrigger);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heroSection = scopeRef.current?.querySelector("[data-scroll-hero]");
        const heroCopy = scopeRef.current?.querySelector("[data-scroll-hero-copy]");
        if (heroSection && heroCopy) {
          gsap.to(heroCopy, {
            y: -28,
            opacity: 0.4,
            ease: "none",
            scrollTrigger: {
              trigger: heroSection,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }

        const bsitSection = scopeRef.current?.querySelector("[data-scroll-bsit]");
        const parallaxMedia = scopeRef.current?.querySelector("[data-scroll-parallax]");
        if (bsitSection && parallaxMedia) {
          gsap.fromTo(
            parallaxMedia,
            { y: 14 },
            {
              y: -14,
              ease: "none",
              scrollTrigger: {
                trigger: bsitSection,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.4,
              },
            }
          );
        }
      });
    },
    { scope: scopeRef }
  );

  return <div ref={scopeRef}>{children}</div>;
}
