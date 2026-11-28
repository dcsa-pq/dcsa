import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { UniformGuideSection } from "@/components/UniformGuideSection";
import { CAMPUS_INFO } from "@/data/campus";

export const metadata: Metadata = {
  title: "Campus Life",
  description:
    "Explore classrooms, IT labs, practical training rooms, and student community life at Datamex College of Saint Adeline – Parañaque.",
};

export default function CampusLifePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Student Community • Sucat, Parañaque"
        title="Campus Life at DCSA Parañaque"
        description="Inside our classrooms, IT workspaces, practical training rooms, and everyday student community along Dr. A. Santos Avenue."
        breadcrumbs={[{ label: "Campus Life" }]}
      />

      {/* Facilities & Learning Spaces */}
      <section className="bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
              Learning Environment
            </p>
            <h2 className="mt-2 font-serif text-[30px] font-semibold text-text-primary lg:text-[36px]">
              Spaces Built for Guided Study
            </h2>
            <p className="mt-3 text-[17px] leading-[1.7] text-text-secondary">
              From early reading corners in Basic Education to Senior High workshops and 4-year BSIT laboratory desks, every learning space supports active instruction.
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {CAMPUS_INFO.facilities.map((facility) => (
              <article
                key={facility.title}
                className="flex flex-col border border-border-hairline bg-surface-white"
              >
                <div className="overflow-hidden border-b border-border-hairline">
                  <img
                    src={facility.image}
                    alt={facility.imageAlt}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-[22px] font-semibold text-brand-maroon">
                    {facility.title}
                  </h3>
                  <p className="mt-2.5 text-[16px] leading-[1.65] text-text-primary">
                    {facility.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Everyday Campus Life Gallery */}
      <section className="border-y border-border-hairline bg-surface-stone py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="text-center">
            <h2 className="text-[22px] font-semibold uppercase tracking-[0.08em] text-text-secondary lg:text-[26px]">
              Campus Community Highlights
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-[16px] text-text-secondary">
              Moments across Basic Education, Senior High School, and BS Information Technology.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {CAMPUS_INFO.campusLifeStrip.map((item) => (
              <figure
                key={item.id}
                className="border border-border-hairline bg-surface-white"
              >
                <div className="overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>
                <figcaption className="p-4">
                  <p className="font-serif text-[16px] font-semibold text-brand-maroon">
                    {item.title}
                  </p>
                  <p className="mt-1.5 text-[14px] leading-snug text-text-secondary">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/academics"
              className="inline-flex items-center gap-2 border border-brand-maroon bg-brand-maroon px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-brand-maroon-dark"
            >
              Explore Academic Programs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/about#visit"
              className="border border-brand-blue bg-surface-white px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue transition-colors duration-150 hover:bg-brand-blue hover:text-text-inverse"
            >
              Schedule a Campus Visit
            </Link>
          </div>
        </div>
      </section>

      {/* Official Senior High & College Uniform Guide */}
      <UniformGuideSection
        id="uniform-guide"
        surface="white"
        actionHref="/admissions"
        actionLabel="View Admissions Guide"
      />
    </div>
  );
}
