"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, MapPin, Menu, Search, X } from "lucide-react";
import { CAMPUS_INFO } from "@/data/campus";
import { SearchDrawer } from "@/components/SearchDrawer";
import type { CampusProfilePayload } from "@/lib/cms/schemas";
import type { SearchResult } from "@/lib/search";

interface SiteHeaderProps {
  campusInfo?: Pick<CampusProfilePayload, "shortName" | "facebookUrl">;
  searchData?: {
    quickLinks: SearchResult[];
    entries: SearchResult[];
  };
}

const LEFT_NAV = [
  { label: "About", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "Admissions", href: "/admissions" },
];

const RIGHT_NAV = [
  { label: "Campus Life", href: "/campus-life" },
  { label: "News & Events", href: "/news-events" },
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SCROLL_THRESHOLD_PX = 80;

function desktopNavLinkClass(active: boolean): string {
  return `dcsa-nav-link inline-block whitespace-nowrap border-b-2 py-[19px] font-normal uppercase leading-[18px] tracking-[0.5px] transition-colors duration-150 ${
    active
      ? "border-brand-maroon text-brand-maroon"
      : "border-transparent text-text-secondary hover:border-brand-maroon hover:text-brand-maroon"
  }`;
}

export function SiteHeader({ campusInfo = CAMPUS_INFO, searchData }: SiteHeaderProps = {}) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  const restoreSearchFocusRef = useRef(false);
  const restoreMobileFocusRef = useRef(false);
  const prevSearchOpenRef = useRef(false);
  const prevMobileOpenRef = useRef(false);

  const closeSearch = useCallback((options?: { restoreFocus?: boolean }) => {
    restoreSearchFocusRef.current = Boolean(options?.restoreFocus);
    setSearchOpen(false);
  }, []);

  const closeMobile = useCallback((options?: { restoreFocus?: boolean }) => {
    restoreMobileFocusRef.current = Boolean(options?.restoreFocus);
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    if (prevSearchOpenRef.current && !searchOpen && restoreSearchFocusRef.current) {
      searchButtonRef.current?.focus();
    }
    restoreSearchFocusRef.current = false;
    prevSearchOpenRef.current = searchOpen;
  }, [searchOpen]);

  useEffect(() => {
    if (prevMobileOpenRef.current && !mobileOpen && restoreMobileFocusRef.current) {
      mobileToggleRef.current?.focus();
    }
    restoreMobileFocusRef.current = false;
    prevMobileOpenRef.current = mobileOpen;
  }, [mobileOpen]);

  useEffect(() => {
    const syncScroll = () => {
      const nextScrolled = window.scrollY > SCROLL_THRESHOLD_PX;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => window.removeEventListener("scroll", syncScroll);
  }, []);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        searchOpen ||
        mobileOpen
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      setSearchOpen(true);
    };
    document.addEventListener("keydown", onGlobalKeyDown);
    return () => document.removeEventListener("keydown", onGlobalKeyDown);
  }, [searchOpen, mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobile({ restoreFocus: true });
      }
    };
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (mobileDrawerRef.current?.contains(target)) return;
      if (mobileToggleRef.current?.contains(target)) return;
      closeMobile({ restoreFocus: false });
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [mobileOpen, closeMobile]);

  const handleMobileDrawerKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !mobileDrawerRef.current) return;
    const focusables = Array.from(
      mobileDrawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    );
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey && (active === first || !mobileDrawerRef.current.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const isActive = (href: string) => {
    if (href === "/news-events") {
      return pathname === "/news-events" || pathname.startsWith("/news-events/");
    }
    return pathname === href;
  };

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className={`sticky top-0 z-40 w-full bg-surface-white font-header transition-shadow duration-200 ${
        scrolled ? "shadow-[0_4px_12px_rgba(0,0,0,0.06)]" : ""
      }`}
    >
      {/* Tier 1: Institutional Maroon Utility Bar */}
      <div className="border-b-[3px] border-brand-blue bg-brand-maroon text-text-inverse">
        <div className="mx-auto flex min-h-[44px] max-w-[1328px] items-center justify-between gap-3 px-4 py-1 text-[12px] font-normal uppercase tracking-normal lg:grid lg:min-h-[42px] lg:grid-cols-[minmax(0,1fr)_228px_minmax(0,1fr)] lg:gap-6 lg:px-4 lg:py-1.5 lg:text-[13px] xl:grid-cols-[minmax(0,1fr)_300px_minmax(0,1fr)] xl:gap-8 xl:px-8">
          <div className="flex items-center gap-2 lg:justify-start xl:gap-5">
            <Link
              href="/news-events"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap hover:underline lg:min-h-0 lg:min-w-0 lg:justify-start lg:py-1"
            >
              News
            </Link>
            <Link
              href="/news-events#events"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap hover:underline lg:min-h-0 lg:min-w-0 lg:justify-start lg:py-1"
            >
              Events
            </Link>
            <span className="hidden items-center gap-1.5 whitespace-nowrap font-normal text-text-inverse-muted xl:inline-flex">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Sucat, Parañaque City
            </span>
          </div>

          <div aria-hidden="true" className="hidden lg:block" />

          <div className="flex items-center justify-end gap-3 xl:gap-5">
            <a
              href={campusInfo.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 whitespace-nowrap hover:underline sm:inline-flex sm:min-h-[44px] lg:min-h-0 lg:py-1"
            >
              Official Facebook
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              ref={searchButtonRef}
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (searchOpen) {
                  closeSearch({ restoreFocus: true });
                } else {
                  setSearchOpen(true);
                }
              }}
              aria-expanded={searchOpen}
              aria-label="Search site"
              className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 border border-white/45 px-3.5 py-2 text-[12px] font-normal uppercase tracking-normal text-text-inverse transition-colors duration-150 hover:border-white hover:bg-white hover:text-brand-maroon active:scale-[0.98] lg:min-h-[34px] lg:py-1 lg:text-[13px]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2: Centered UChicago-Style Curved Shield Wordmark Navigation Bar */}
      <div className="border-b border-border-hairline bg-surface-white">
        <nav
          aria-label="Main navigation"
          className="mx-auto grid max-w-[1328px] grid-cols-[1fr_auto] items-center gap-3 px-4 lg:grid-cols-[minmax(0,1fr)_228px_minmax(0,1fr)] lg:gap-6 lg:px-4 xl:grid-cols-[minmax(0,1fr)_300px_minmax(0,1fr)] xl:gap-8 xl:px-8"
        >
          {/* Left Nav (Desktop) — right-aligned toward the center shield */}
          <ul className="hidden items-center gap-4 lg:flex lg:justify-end xl:gap-5 2xl:gap-6">
            {LEFT_NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={desktopNavLinkClass(active)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Centered Curved Heraldic White Shield Banner spanning from top:0 */}
          <div
            data-header-shield=""
            className={`relative z-40 justify-self-start lg:absolute lg:left-1/2 lg:top-0 lg:w-[228px] lg:-translate-x-1/2 lg:origin-top lg:transition-transform lg:duration-[240ms] lg:ease-[cubic-bezier(0.23,1,0.32,1)] lg:drop-shadow-[0_4px_12px_rgba(0,0,0,0.12)] xl:w-[300px] ${
              scrolled ? "lg:scale-[0.90] xl:scale-[0.86]" : "lg:scale-100"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 360 144"
              preserveAspectRatio="none"
              className="pointer-events-none hidden h-full w-full lg:absolute lg:inset-0 lg:block"
            >
              <path
                d="M 0 0 H 360 V 74 C 360 112 338 128 294 133 L 180 144 L 66 133 C 22 128 0 112 0 74 Z"
                fill="#FFFFFF"
              />
            </svg>
            <Link
              href="/"
              draggable={false}
              aria-label="Datamex College of Saint Adeline – Parañaque Home"
              className="relative z-10 flex items-center gap-3 select-none py-3 lg:min-h-[120px] lg:gap-2 lg:px-3.5 lg:pt-3 lg:pb-6 xl:min-h-[128px] xl:gap-2.5 xl:px-5 xl:pt-3 xl:pb-6"
            >
              <img
                src="/images/dcsa-crest.png"
                alt="Datamex College of Saint Adeline – Parañaque Crest"
                width={50}
                height={50}
                draggable={false}
                decoding="async"
                className="h-11 w-11 shrink-0 object-contain lg:h-[42px] lg:w-[42px] xl:h-[50px] xl:w-[50px]"
              />
              <svg
                data-header-wordmark=""
                aria-hidden="true"
                viewBox="0 0 232 50"
                className="h-auto w-[178px] shrink-0 text-brand-maroon sm:w-[198px] lg:w-auto lg:min-w-0 lg:flex-1"
              >
                <text
                  x="1"
                  y="14"
                  textLength="230"
                  lengthAdjust="spacing"
                  fill="currentColor"
                  style={{ fontFamily: "var(--font-serif)", fontSize: "14px", fontWeight: 400 }}
                >
                  DATAMEX COLLEGE OF
                </text>
                <text
                  x="1"
                  y="43"
                  textLength="230"
                  lengthAdjust="spacing"
                  fill="currentColor"
                  style={{ fontFamily: "var(--font-serif)", fontSize: "27.5px", fontWeight: 400 }}
                >
                  SAINT ADELINE
                </text>
              </svg>
              <span data-shield-text="" className="sr-only">
                Datamex College of Saint Adeline – Parañaque Campus
              </span>
            </Link>
          </div>

          {/* Center column spacer keeping desktop right nav aligned cleanly */}
          <div aria-hidden="true" className="hidden lg:block" />

          {/* Right Nav (Desktop) — left-aligned away from the center shield */}
          <div className="hidden items-center gap-3 lg:flex lg:justify-start xl:gap-5 2xl:gap-6">
            <ul className="flex items-center gap-3 xl:gap-5 2xl:gap-6">
              {RIGHT_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={desktopNavLinkClass(active)}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/admissions"
              className="whitespace-nowrap border border-brand-maroon bg-brand-maroon px-3 py-2 text-[12px] font-medium uppercase leading-[18px] tracking-[0.5px] text-text-inverse transition-colors duration-150 hover:border-brand-maroon-dark hover:bg-brand-maroon-dark active:scale-[0.98] xl:px-4 xl:py-2.5 xl:text-[13px] 2xl:px-5 2xl:text-[14px]"
            >
              Enroll Now
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center justify-end lg:hidden">
            <button
              ref={mobileToggleRef}
              type="button"
              onClick={() => {
                setSearchOpen(false);
                if (mobileOpen) {
                  closeMobile({ restoreFocus: true });
                } else {
                  setMobileOpen(true);
                }
              }}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2 border border-border-hairline px-3.5 py-2 text-[13px] font-normal uppercase tracking-[0.5px] text-text-primary hover:border-brand-maroon hover:text-brand-maroon active:scale-[0.98]"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          ref={mobileDrawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile campus navigation"
          onKeyDown={handleMobileDrawerKeyDown}
          className="dcsa-drawer-enter relative z-50 max-h-[calc(100dvh-7.5rem)] overflow-y-auto border-b-2 border-brand-maroon bg-surface-white lg:hidden"
        >
          <div className="mx-auto max-w-[1328px] px-4 py-4">
            <ul className="flex flex-col divide-y divide-border-hairline">
              {[...LEFT_NAV, ...RIGHT_NAV].map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => closeMobile({ restoreFocus: false })}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-[44px] items-center py-3 text-[16px] font-medium uppercase tracking-[0.5px] ${
                        active ? "text-brand-maroon" : "text-text-primary"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 border-t border-border-hairline pt-4">
              <Link
                href="/admissions"
                onClick={() => closeMobile({ restoreFocus: false })}
                className="inline-flex min-h-[44px] items-center border border-brand-maroon bg-brand-maroon px-4 py-2 text-[13px] font-medium uppercase tracking-[0.5px] text-text-inverse active:scale-[0.98]"
              >
                Enroll Now
              </Link>
              <a
                href={campusInfo.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 border border-border-hairline px-4 py-2 text-[13px] font-medium uppercase tracking-[0.5px] text-text-primary active:scale-[0.98]"
              >
                Official Facebook
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Search Drawer */}
      <SearchDrawer
        isOpen={searchOpen}
        onClose={closeSearch}
        triggerRef={searchButtonRef}
        quickLinks={searchData?.quickLinks}
        searchEntries={searchData?.entries}
      />
    </header>
  );
}
