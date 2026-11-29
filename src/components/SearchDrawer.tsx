"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import {
  filterSearchEntries,
  QUICK_SEARCH_LINKS,
  searchSite,
  type SearchResult,
} from "@/lib/search";

interface SearchDrawerProps {
  isOpen: boolean;
  onClose: (options?: { restoreFocus?: boolean }) => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  quickLinks?: SearchResult[];
  searchEntries?: SearchResult[];
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function SearchDrawer({
  isOpen,
  onClose,
  triggerRef,
  quickLinks,
  searchEntries,
}: SearchDrawerProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose({ restoreFocus: true });
      }
    };

    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (dialogRef.current?.contains(target)) return;
      if (triggerRef?.current?.contains(target)) return;
      onClose({ restoreFocus: false });
    };

    document.addEventListener("keydown", handleDocumentKeyDown);
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      document.removeEventListener("keydown", handleDocumentKeyDown);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) {
    return null;
  }

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    );
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey && (active === first || !dialogRef.current.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const trimmed = query.trim();
  const results = trimmed
    ? searchEntries
      ? filterSearchEntries(trimmed, searchEntries)
      : searchSite(trimmed)
    : quickLinks ?? QUICK_SEARCH_LINKS;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Search Datamex Parañaque"
      onKeyDown={handleDialogKeyDown}
      className="dcsa-drawer-enter relative z-50 max-h-[calc(100dvh-7.5rem)] overflow-y-auto border-b-2 border-brand-maroon bg-surface-white font-sans shadow-[0_12px_28px_rgba(0,0,0,0.14)]"
    >
      <div className="mx-auto max-w-[1328px] px-4 py-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 border-b border-border-hairline pb-3 transition-colors duration-150 focus-within:border-brand-maroon">
          <div className="flex flex-1 items-center gap-3">
            <Search className="h-5 w-5 shrink-0 text-brand-maroon" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              role="searchbox"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search K–10, Senior High strands (ICT, ABM, HUMSS, GAS, HE), BSIT, or Admissions..."
              aria-label="Search campus pages and programs"
              className="w-full bg-transparent py-2 text-[17px] text-text-primary placeholder:text-text-secondary/75 focus:outline-none"
            />
          </div>
          {trimmed && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="inline-flex min-h-[44px] items-center border border-border-hairline px-3.5 py-2 text-[14px] font-semibold text-text-secondary hover:border-brand-maroon hover:text-brand-maroon active:scale-[0.98]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => onClose({ restoreFocus: true })}
            aria-label="Close search"
            className="flex h-11 w-11 shrink-0 items-center justify-center border border-border-hairline text-text-primary hover:border-brand-maroon hover:text-brand-maroon active:scale-[0.98]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-5">
          <p data-tabular="" className="mb-3 text-[14px] font-semibold text-text-secondary">
            {trimmed
              ? `Results for "${trimmed}" (${results.length})`
              : "Popular Campus Links"}
          </p>

          {results.length === 0 ? (
            <div className="border border-border-hairline bg-surface-stone p-5 text-[15px] text-text-primary">
              <p className="font-semibold">No matching pages or programs found.</p>
              <p className="mt-1 text-text-secondary">
                Try searching for <span className="font-semibold">BSIT</span>,{" "}
                <span className="font-semibold">Senior High</span>,{" "}
                <span className="font-semibold">Kinder</span>, or{" "}
                <span className="font-semibold">Admissions</span>, or browse our{" "}
                <Link
                  href="/academics"
                  onClick={() => onClose({ restoreFocus: false })}
                  className="font-semibold text-brand-maroon underline"
                >
                  Academics overview
                </Link>
                .
              </p>
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {results.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => onClose({ restoreFocus: false })}
                    className="group flex h-full flex-col justify-between border border-border-hairline bg-surface-white p-4 transition-colors duration-150 hover:border-brand-maroon hover:bg-surface-stone"
                  >
                    <div>
                      <span className="block text-[13px] font-semibold text-brand-maroon">
                        {item.category}
                      </span>
                      <span className="mt-1 block font-serif text-[19px] font-semibold text-text-primary group-hover:text-brand-maroon">
                        {item.title}
                      </span>
                      <span className="mt-1.5 block text-[15px] leading-snug text-text-secondary">
                        {item.summary}
                      </span>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-maroon">
                      Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
