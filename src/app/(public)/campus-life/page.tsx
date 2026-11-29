import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Wifi, Wind } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { UniformGuideSection } from "@/components/UniformGuideSection";
import { getAdmissionsConfig, getCampusLifeConfig } from "@/lib/cms/queries";

export const metadata: Metadata = {
  title: "Campus Life",
  description:
    "Explore classrooms, IT labs, practical training rooms, and student community life at Datamex College of Saint Adeline – Parañaque.",
};

function getStripColsClass(count: number): string {
  if (count <= 2) return "sm:grid-cols-2";
  if (count === 3) return "sm:grid-cols-2 lg:grid-cols-3";
  if (count === 4) return "sm:grid-cols-2 lg:grid-cols-4";
  return "sm:grid-cols-2 lg:grid-cols-5";
}

export default async function CampusLifePage() {
  const [campusLifeConfig, admissionsConfig] = await Promise.all([
    getCampusLifeConfig(),
    getAdmissionsConfig(),
  ]);

  const { facilities, campusLifeStrip, uniformGuide, annualSchoolEvents = [] } = campusLifeConfig;
  const amenities = admissionsConfig.perks2026.amenities;

  return (
    <div>
      <PageHeader
        title="Campus Life at DCSA Parañaque"
        description="Classrooms, IT laboratories, training spaces, uniforms, and annual campus traditions."
        breadcrumbs={[{ label: "Campus Life" }]}
      />

      {/* Facilities & Learning Spaces */}
      <section className="bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-serif text-[32px] font-semibold text-text-primary lg:text-[40px]">
              Spaces Built for Guided Study
            </h2>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {facilities.map((facility, idx) => (
              <article
                key={facility.title}
                className="flex flex-col border border-border-hairline bg-surface-white"
              >
                <div className="overflow-hidden border-b border-border-hairline">
                  <img
                    src={facility.image}
                    alt={facility.imageAlt}
                    loading={idx >= 2 ? "lazy" : undefined}
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-[24px] font-semibold text-brand-maroon">
                    {facility.title}
                  </h3>
                  <p className="mt-2.5 text-[17px] leading-[1.68] text-text-primary">
                    {facility.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 border border-border-hairline bg-surface-stone p-6 lg:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-serif text-[24px] font-semibold text-text-primary">
                  Student Learning Amenities
                </h3>
              </div>
              <div className="flex flex-wrap gap-6 text-[16px] font-semibold text-text-primary">
                {amenities[0] && (
                  <span className="inline-flex items-center gap-2">
                    <Wind className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                    {amenities[0]}
                  </span>
                )}
                {amenities[1] && (
                  <span className="inline-flex items-center gap-2">
                    <Wifi className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
                    {amenities[1]}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Everyday Campus Life Gallery */}
      <section className="border-y border-border-hairline bg-surface-stone py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="text-center">
            <h2 className="text-[24px] font-semibold uppercase tracking-[0.08em] text-text-secondary lg:text-[28px]">
              Campus Community Highlights
            </h2>
          </div>

          <div className={`mt-10 grid gap-5 ${getStripColsClass(campusLifeStrip.length)}`}>
            {campusLifeStrip.map((item) => (
              <figure
                key={item.id}
                className="border border-border-hairline bg-surface-white"
              >
                <div className="overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>
                <figcaption className="p-4">
                  <p className="font-serif text-[18px] font-semibold text-brand-maroon">
                    {item.title}
                  </p>
                  <p className="mt-1.5 text-[15px] leading-snug text-text-secondary">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/academics"
              className="inline-flex items-center gap-2 border border-brand-maroon bg-brand-maroon px-7 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-brand-maroon-dark"
            >
              Explore Programs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/about#visit"
              className="border border-brand-blue px-7 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-blue transition-colors duration-150 hover:bg-brand-blue hover:text-text-inverse"
            >
              Visit Sucat Campus
            </Link>
          </div>
        </div>
      </section>

      {/* Official Uniform Guide */}
      <UniformGuideSection
        id="uniform-guide"
        surface="white"
        actionHref="/admissions"
        actionLabel="See Walk-In Enrollment Guide"
        uniformGuide={uniformGuide}
      />

      {/* Annual School Events & Campus Traditions */}
      <section
        id="school-events"
        className="border-t border-border-hairline bg-surface-stone py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border-hairline pb-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-serif text-[30px] font-semibold text-text-primary lg:text-[38px]">
                Annual School Events
              </h2>
            </div>
            <Link
              href="/news-events#events"
              className="inline-flex shrink-0 items-center gap-1.5 border border-brand-blue px-6 py-3 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-blue transition-colors duration-150 hover:bg-brand-blue hover:text-text-inverse"
            >
              See Scheduled Dates
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {annualSchoolEvents.map((eventName, idx) => (
              <div
                key={eventName}
                className="border border-border-hairline bg-surface-white p-5"
              >
                <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                  {String(idx + 1).padStart(2, "0")}
                </p>
                <p className="mt-1.5 font-serif text-[18px] font-semibold text-text-primary">
                  {eventName}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
