import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
}

export function PageHeader({ eyebrow, title, description, breadcrumbs }: PageHeaderProps) {
  return (
    <section className="border-b border-border-hairline bg-surface-stone py-12 lg:py-16">
      <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] text-text-secondary">
          <Link href="/" className="font-medium hover:text-brand-maroon hover:underline">
            Home
          </Link>
          {breadcrumbs.map((crumb) => (
            <span key={crumb.label} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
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

        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
          {eyebrow}
        </p>
        <h1 className="mt-2 max-w-4xl font-serif text-[32px] font-semibold leading-[1.15] text-text-primary lg:text-[44px]">
          {title}
        </h1>
        <p className="mt-4 max-w-3xl text-[17px] leading-[1.7] text-text-secondary">
          {description}
        </p>
      </div>
    </section>
  );
}
