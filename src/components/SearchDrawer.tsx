"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { QUICK_SEARCH_LINKS, searchSite } from "@/lib/search";

interface SearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchDrawer({ isOpen, onClose }: SearchDrawerProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const trimmed = query.trim();
  const results = trimmed ? searchSite(trimmed) : QUICK_SEARCH_LINKS;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Datamex Parañaque"
      className="border-b-2 border-brand-maroon bg-surface-white shadow-[0_12px_28px_rgba(0,0,0,0.14)]"
    >
      <div className="mx-auto max-w-[1328px] px-4 py-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 border-b border-border-hairline pb-4">
          <div className="flex flex-1 items-center gap-3">
            <Search className="h-5 w-5 shrink-0 text-brand-maroon" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              role="searchbox"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search K–10, Senior High strands (ICT, ABM, HUMSS, GAS, HE), BSIT, or Admissions..."
              aria-label="Search campus pages and programs"
              className="w-full bg-transparent text-[16px] text-text-primary placeholder:text-text-secondary/75 focus:outline-none"
            />
          </div>
          {trimmed && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="border border-border-hairline px-3 py-1.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-secondary hover:border-brand-maroon hover:text-brand-maroon"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-9 w-9 items-center justify-center border border-border-hairline text-text-primary hover:border-brand-maroon hover:text-brand-maroon"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-5">
          <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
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
                  onClick={onClose}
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
                    onClick={onClose}
                    className="group flex h-full flex-col justify-between border border-border-hairline bg-surface-white p-4 transition-colors duration-150 hover:border-brand-maroon hover:bg-surface-stone"
                  >
                    <div>
                      <span className="block text-[12px] font-semibold uppercase tracking-[0.06em] text-brand-maroon">
                        {item.category}
                      </span>
                      <span className="mt-1 block font-serif text-[17px] font-semibold text-text-primary group-hover:text-brand-maroon">
                        {item.title}
                      </span>
                      <span className="mt-1.5 block text-[14px] leading-snug text-text-secondary">
                        {item.summary}
                      </span>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-brand-maroon">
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
