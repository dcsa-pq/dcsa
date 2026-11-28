import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getAcademicsConfig } from "@/lib/cms/queries";

export const metadata: Metadata = {
  title: "Academics",
  description:
    "Explore academic programs at Datamex College of Saint Adeline – Parañaque: Basic Education (K–10), Senior High School (Academic & TechPro Strands aligned with ABM, HUMSS, GAS, ICT, and HE), and 4-Year BS Information Technology.",
};

export default async function AcademicsPage() {
  const { basicEdLevels, shsTracks, shsStrands, bsitProgram, soonToOfferCollege } =
    await getAcademicsConfig();

  return (
    <div>
      <PageHeader
        eyebrow="Parañaque Campus Offerings"
        title="Academic Programs"
        description="Structured educational pathways under one Parañaque campus—from early childhood classrooms and Senior High School tracks to our 4-year undergraduate IT degree."
        breadcrumbs={[{ label: "Academics" }]}
      />

      {/* In-Page Jump Navigation */}
      <nav
        aria-label="Academic program sections"
        className="border-b border-border-hairline bg-surface-white"
      >
        <div className="mx-auto flex max-w-[1328px] flex-wrap items-center gap-3 px-4 py-4 lg:px-8">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
            Jump to:
          </span>
          <a
            href="#basic-ed"
            className="border border-border-hairline px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary transition-colors duration-150 hover:border-brand-maroon hover:text-brand-maroon"
          >
            Basic Education (K–10)
          </a>
          <a
            href="#senior-high"
            className="border border-border-hairline px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary transition-colors duration-150 hover:border-brand-maroon hover:text-brand-maroon"
          >
            Senior High School
          </a>
          <a
            href="#college-bsit"
            className="border border-brand-blue bg-brand-blue px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-inverse transition-colors duration-150 hover:bg-brand-blue-dark"
          >
            College: 4-Year BSIT
          </a>
        </div>
      </nav>

      {/* Section 1: Basic Education (Kinder to Grade 10) */}
      <section id="basic-ed" className="bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
              Preschool • Elementary • Junior High School
            </p>
            <h2 className="mt-2 font-serif text-[30px] font-semibold text-text-primary lg:text-[36px]">
              Basic Education: Kinder to Grade 10
            </h2>
            <p className="mt-3 text-[17px] leading-[1.7] text-text-secondary">
              Steady foundational instruction across early literacy, mathematics, science, and values formation inside attentive Parañaque classrooms.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {basicEdLevels.map((level) => (
              <article
                key={level.id}
                className="flex flex-col justify-between border border-border-hairline bg-surface-white p-7"
              >
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
                    {level.grades}
                  </p>
                  <h3 className="mt-2 font-serif text-[23px] font-semibold text-brand-maroon">
                    {level.name}
                  </h3>
                  <p className="mt-3 text-[16px] leading-[1.65] text-text-primary">
                    {level.description}
                  </p>
                </div>

                <ul className="mt-6 space-y-2 border-t border-border-hairline pt-4 text-[14px] text-text-secondary">
                  {level.focusAreas.map((area) => (
                    <li key={area} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-brand-maroon"
                        aria-hidden="true"
                      />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Senior High School */}
      <section
        id="senior-high"
        className="border-y border-border-hairline bg-surface-stone py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
              Grades 11 &amp; 12 • 2026 Academic &amp; TechPro Strands
            </p>
            <h2 className="mt-2 font-serif text-[30px] font-semibold text-text-primary lg:text-[36px]">
              Senior High School
            </h2>
            <p className="mt-3 text-[17px] leading-[1.7] text-text-secondary">
              DCSA Parañaque offers updated 2026 Academic and TechPro Senior High School strands bridging secondary mastery with collegiate study and technical readiness.
            </p>
          </div>

          <div className="mt-10 space-y-12">
            {shsTracks.map((track) => {
              const strandsInTrack = shsStrands.filter((s) => s.track === track);
              const isTechPro = track === "TechPro Strand";
              return (
                <div key={track}>
                  <h3 className="border-b border-border-hairline pb-3 text-[15px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
                    {track}
                  </h3>
                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    {strandsInTrack.map((strand) => (
                      <article
                        key={strand.id}
                        className="flex flex-col justify-between border border-border-hairline bg-surface-white p-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {strand.alignedCodes.map((code) => (
                              <span
                                key={code}
                                className={`inline-block border px-2.5 py-0.5 text-[12px] font-semibold uppercase tracking-[0.08em] ${
                                  isTechPro
                                    ? "border-brand-blue text-brand-blue"
                                    : "border-brand-maroon text-brand-maroon"
                                }`}
                              >
                                {code}
                              </span>
                            ))}
                          </div>
                          <h4 className="mt-3 font-serif text-[21px] font-semibold leading-snug text-text-primary">
                            {strand.name}
                          </h4>
                          <p className="mt-3 text-[15px] leading-[1.65] text-text-secondary">
                            {strand.summary}
                          </p>
                        </div>

                        <p className="mt-5 border-t border-border-hairline pt-4 text-[14px] text-text-primary">
                          <span
                            className={`font-semibold ${
                              isTechPro ? "text-brand-blue" : "text-brand-maroon"
                            }`}
                          >
                            Best suited for:{" "}
                          </span>
                          {strand.idealFor}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: College (4-Year BSIT Only) */}
      <section id="college-bsit" className="bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                College Department • {bsitProgram.durationYears}-Year Degree Program
              </p>
              <h2 className="mt-2 font-serif text-[32px] font-semibold leading-[1.15] text-text-primary lg:text-[40px]">
                {bsitProgram.title}
              </h2>
              <p className="mt-4 text-[17px] leading-[1.7] text-text-primary">
                {bsitProgram.overview}
              </p>

              <div className="mt-5 border border-brand-maroon/25 bg-[#FDF8F8] px-5 py-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                  2026 BSIT Tuition Benefit
                </p>
                <p className="mt-1 font-serif text-[19px] font-semibold text-text-primary">
                  No Tuition Fee for 1st Year and 2nd Year — Pay Miscellaneous Only
                </p>
                <p className="mt-0.5 text-[14px] text-text-secondary">
                  Early Bird Enrollment Discount and PHP 500 Bring-a-Friend reward also available for incoming College enrollees.
                </p>
              </div>

              <div className="mt-6 border border-border-hairline bg-surface-stone p-5">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                  Core Technical Focus Areas
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {bsitProgram.coreCompetencies.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[15px] text-text-primary"
                    >
                      <ChevronRight
                        className="mt-1 h-4 w-4 shrink-0 text-brand-blue"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border border-border-hairline bg-surface-white">
              <img
                src="/images/bsit-lab.jpg"
                alt="BSIT college students working inside DCSA Parañaque computer laboratory"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="border-t border-border-hairline p-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                  Graduate Pathways
                </p>
                <ul className="mt-2 space-y-1.5 text-[15px] text-text-secondary">
                  {bsitProgram.careers.map((career) => (
                    <li key={career} className="flex items-center gap-2">
                      <Check
                        className="h-4 w-4 shrink-0 text-brand-blue"
                        aria-hidden="true"
                      />
                      <span>{career}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Year 1 to Year 4 Roadmap */}
          <div className="mt-12">
            <h3 className="text-[15px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
              4-Year Study Progression
            </h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {bsitProgram.years.map((stage) => (
                <article
                  key={stage.year}
                  className="border border-border-hairline bg-surface-stone p-6"
                >
                  <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                    {stage.year}
                  </p>
                  <h4 className="mt-1.5 font-serif text-[20px] font-semibold leading-snug text-text-primary">
                    {stage.title}
                  </h4>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-text-secondary">
                    {stage.focus}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Soon to Offer College Programs */}
          {soonToOfferCollege.length > 0 && (
            <div id="soon-to-offer" className="mt-14 border border-border-hairline bg-surface-stone p-7 lg:p-8">
              <div className="flex flex-col justify-between gap-2 border-b border-border-hairline pb-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                    Upcoming Programs • Not Yet Open for Enrollment
                  </p>
                  <h3 className="mt-1 font-serif text-[24px] font-semibold text-text-primary">
                    Soon to Offer
                  </h3>
                </div>
                <p className="text-[14px] text-text-secondary">
                  BSIT remains our sole active college degree while upcoming courses are prepared.
                </p>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {soonToOfferCollege.map((program) => (
                  <div
                    key={program}
                    className="border border-border-hairline bg-surface-white p-5"
                  >
                    <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                      Planned Course
                    </p>
                    <p className="mt-1.5 font-serif text-[20px] font-semibold text-text-primary">
                      {program}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admissions CTA */}
          <div className="mt-14 flex flex-col justify-between gap-6 bg-brand-maroon p-8 text-text-inverse lg:flex-row lg:items-center">
            <div>
              <h3 className="font-serif text-[26px] font-semibold text-text-inverse">
                Ready to Review Enrollment Requirements?
              </h3>
              <p className="mt-1 text-[16px] text-text-inverse-muted">
                See complete walk-in checklists for Kinder–Grade 10, Senior High School, and BSIT applicants.
              </p>
            </div>
            <Link
              href="/admissions"
              className="inline-flex shrink-0 items-center gap-2 border border-white px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-maroon"
            >
              Go to Admissions Guide
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
