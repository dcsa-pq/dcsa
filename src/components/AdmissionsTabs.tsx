"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { RequirementGroup } from "@/data/admissions";

interface AdmissionsTabsProps {
  groups: RequirementGroup[];
}

export function AdmissionsTabs({ groups }: AdmissionsTabsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeGroup = groups[activeIndex];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % groups.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + groups.length) % groups.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = groups.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Admission requirements by academic level"
        className="flex flex-wrap border-b border-border-hairline"
      >
        {groups.map((group, index) => {
          const isSelected = index === activeIndex;
          return (
            <button
              key={group.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`tab-${group.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${group.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`border border-b-0 px-5 py-3.5 text-[15px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 ${
                isSelected
                  ? "border-brand-maroon bg-brand-maroon text-text-inverse"
                  : "border-border-hairline bg-surface-stone text-text-secondary hover:bg-surface-white hover:text-brand-maroon"
              }`}
            >
              {group.label}
            </button>
          );
        })}
      </div>

      <div
        key={activeGroup.id}
        id={`panel-${activeGroup.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeGroup.id}`}
        tabIndex={0}
        className="dcsa-panel-enter border border-t-0 border-border-hairline bg-surface-white p-6 lg:p-8"
      >
        <div className="border-b border-border-hairline pb-4">
          <h3 className="font-serif text-[28px] font-semibold text-brand-maroon">
            {activeGroup.label}
          </h3>
          <p className="mt-1.5 text-[17px] text-text-secondary">{activeGroup.subtitle}</p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {activeGroup.sections.map((section) => (
            <div
              key={section.audience}
              className="border border-border-hairline bg-surface-stone p-6"
            >
              <h4 className="font-serif text-[21px] font-semibold text-text-primary">
                {section.audience}
              </h4>
              <ul className="mt-4 space-y-2.5 text-[16px] leading-relaxed text-text-primary">
                {section.documents.map((doc) => (
                  <li key={doc} className="flex items-start gap-2.5">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-brand-maroon"
                      aria-hidden="true"
                    />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 border border-border-hairline bg-surface-white p-5 sm:flex-row sm:items-center">
          <p className="text-[15px] text-text-secondary">{activeGroup.notes}</p>
          <Link
            href="/about#visit"
            className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue hover:underline"
          >
            See Campus Directions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
