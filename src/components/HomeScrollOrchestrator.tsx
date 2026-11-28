"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Client-side GSAP ScrollTrigger orchestrator for the homepage while keeping
 * page.tsx as a cached Server Component. Respects prefers-reduced-motion.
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

        const headings = scopeRef.current?.querySelectorAll("[data-scroll-heading]");
        if (headings && headings.length > 0) {
          ScrollTrigger.batch(headings, {
            start: "top 90%",
            once: true,
            onEnter: (batch) => {
              gsap.fromTo(
                batch,
                { y: 14, opacity: 0.72 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.26,
                  stagger: 0.05,
                  ease: "power2.out",
                  clearProps: "transform,opacity",
                }
              );
            },
          });
        }

        const cards = scopeRef.current?.querySelectorAll("[data-scroll-card]");
        if (cards && cards.length > 0) {
          ScrollTrigger.batch(cards, {
            start: "top 88%",
            once: true,
            onEnter: (batch) => {
              gsap.fromTo(
                batch,
                { y: 18, opacity: 0.78 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.28,
                  stagger: 0.05,
                  ease: "power2.out",
                  clearProps: "transform,opacity",
                }
              );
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
