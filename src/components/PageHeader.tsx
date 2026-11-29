import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
}

export function PageHeader({ eyebrow, title, description, breadcrumbs }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-border-hairline bg-surface-stone py-14 lg:py-18">
      <div
        aria-hidden="true"
        data-pageheader-laurel=""
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <img
          src="/images/dcsa-laurel-watermark.png"
          alt=""
          decoding="async"
          className="absolute -bottom-8 -right-6 w-[180px] max-w-none -rotate-12 opacity-[0.065] sm:-bottom-10 sm:right-2 sm:w-[220px] lg:-bottom-12 lg:right-8 lg:w-[250px]"
        />
      </div>
      <div className="relative z-10 mx-auto max-w-[1328px] px-4 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[14px] text-text-secondary">
          <Link href="/" className="font-medium hover:text-brand-maroon hover:underline">
            Home
          </Link>
          {breadcrumbs.map((crumb) => (
            <span key={crumb.label} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-4 w-4 text-text-secondary" aria-hidden="true" />
              {crumb.href ? (
                <Link href={crumb.href} className="font-medium hover:text-brand-maroon hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-semibold text-brand-maroon">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>

        {eyebrow && (
          <p className="mb-2 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-4xl font-serif text-[36px] font-semibold leading-[1.12] text-text-primary lg:text-[48px]">
          {title}
        </h1>
        <p className="mt-4 max-w-3xl text-[18px] leading-[1.7] text-text-secondary lg:text-[19px]">
          {description}
        </p>
      </div>
    </section>
  );
}
