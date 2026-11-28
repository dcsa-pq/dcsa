"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, MapPin, Menu, Search, X } from "lucide-react";
import { CAMPUS_INFO } from "@/data/campus";
import { SearchDrawer } from "@/components/SearchDrawer";

const LEFT_NAV = [
  { label: "About", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "Admissions", href: "/admissions" },
];

const RIGHT_NAV = [
  { label: "Campus Life", href: "/campus-life" },
  { label: "News & Events", href: "/news-events" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/news-events") {
      return pathname === "/news-events" || pathname.startsWith("/news-events/");
    }
    return pathname === href;
  };

  return (
    <header className="relative z-40 w-full bg-surface-white">
      {/* Tier 1: Institutional Maroon Utility Bar */}
      <div className="bg-brand-maroon text-text-inverse">
        <div className="mx-auto flex min-h-[38px] max-w-[1328px] items-center justify-between gap-4 px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] lg:px-8">
          <div className="flex items-center gap-5">
            <Link href="/news-events" className="hover:underline">
              News
            </Link>
            <Link href="/news-events#events" className="hover:underline">
              Events
            </Link>
            <span className="hidden items-center gap-1.5 text-text-inverse-muted sm:inline-flex">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Sucat, Parañaque City
            </span>
          </div>

          <div className="flex items-center gap-4 lg:gap-5">
            <a
              href={CAMPUS_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 hover:underline sm:inline-flex"
            >
              Official Facebook
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <Link href="/about#visit" className="hidden hover:underline md:inline">
              Visit Campus
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen((prev) => !prev);
              }}
              aria-expanded={searchOpen}
              aria-label="Search site"
              className="inline-flex items-center gap-1.5 border border-white/40 px-2.5 py-0.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-text-inverse transition-colors duration-150 hover:border-white hover:bg-white hover:text-brand-maroon"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2: Centered Crest White Navigation Bar */}
      <div className="border-b border-border-hairline bg-surface-white">
        <nav
          aria-label="Main navigation"
          className="mx-auto grid max-w-[1328px] grid-cols-[1fr_auto] items-center gap-4 px-4 lg:grid-cols-[1fr_auto_1fr] lg:px-8"
        >
          {/* Left Nav (Desktop) */}
          <ul className="hidden items-center gap-7 lg:flex">
            {LEFT_NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-block border-b-2 py-5 text-[14px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 ${
                      active
                        ? "border-brand-maroon text-brand-maroon"
                        : "border-transparent text-text-secondary hover:border-brand-maroon hover:text-brand-maroon"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Centered Architectural Shield Crest */}
          <Link
            href="/"
            aria-label="Datamex College of Saint Adeline – Parañaque Home"
            className="relative z-30 flex items-center gap-3 justify-self-start py-2.5 lg:-mb-5 lg:justify-self-center lg:border-x lg:border-border-hairline lg:bg-surface-white lg:px-6 lg:pt-3 lg:pb-5 lg:dcsa-shield-clip lg:shadow-[0_6px_16px_rgba(0,0,0,0.08)]"
          >
            <img
              src="/images/dcsa-crest.png"
              alt="Datamex College of Saint Adeline – Parañaque Crest"
              className="h-11 w-11 shrink-0 object-contain lg:h-12 lg:w-12"
            />
            <span className="flex flex-col leading-tight">
              <span className="font-serif text-[14px] font-bold tracking-tight text-brand-maroon sm:text-[16px]">
                Datamex College of Saint Adeline
              </span>
              <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-secondary">
                Parañaque Campus
              </span>
            </span>
          </Link>

          {/* Right Nav (Desktop) */}
          <div className="hidden items-center justify-end gap-7 lg:flex">
            <ul className="flex items-center gap-7">
              {RIGHT_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`inline-block border-b-2 py-5 text-[14px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 ${
                        active
                          ? "border-brand-maroon text-brand-maroon"
                          : "border-transparent text-text-secondary hover:border-brand-maroon hover:text-brand-maroon"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/about#visit"
              className="border border-brand-maroon px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon transition-colors duration-150 hover:bg-brand-maroon hover:text-text-inverse"
            >
              Visit Us
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center justify-end lg:hidden">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setMobileOpen((prev) => !prev);
              }}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex items-center gap-2 border border-border-hairline px-3 py-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary hover:border-brand-maroon hover:text-brand-maroon"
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
        <div className="border-b-2 border-brand-maroon bg-surface-white lg:hidden">
          <div className="mx-auto max-w-[1328px] px-4 py-4">
            <ul className="flex flex-col divide-y divide-border-hairline">
              {[...LEFT_NAV, ...RIGHT_NAV].map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`block py-3 text-[15px] font-semibold uppercase tracking-[0.06em] ${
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
                href="/about#visit"
                onClick={() => setMobileOpen(false)}
                className="border border-brand-maroon bg-brand-maroon px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-inverse"
              >
                Visit Sucat Campus
              </Link>
              <a
                href={CAMPUS_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-border-hairline px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary"
              >
                Official Facebook
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Search Drawer */}
      <SearchDrawer isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
