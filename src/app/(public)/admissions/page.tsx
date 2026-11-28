import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ExternalLink, MapPin } from "lucide-react";
import { AdmissionPerksGrid } from "@/components/AdmissionPerksGrid";
import { AdmissionsTabs } from "@/components/AdmissionsTabs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { PageHeader } from "@/components/PageHeader";
import { UniformGuideSection } from "@/components/UniformGuideSection";
import {
  getAdmissionsConfig,
  getCampusLifeConfig,
  getCampusProfile,
} from "@/lib/cms/queries";

export const metadata: Metadata = {
  title: "Admissions Guide",
  description:
    "Walk-in enrollment steps, documentary requirements for Kinder–Grade 10, Senior High School, and 4-Year BSIT, and campus hours for DCSA Parañaque.",
};

export default async function AdmissionsPage() {
  const [admissionsConfig, campusInfo, campusLifeConfig] = await Promise.all([
    getAdmissionsConfig(),
    getCampusProfile(),
    getCampusLifeConfig(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="DCSA Parañaque Admissions"
        title="Walk-In Enrollment & Requirements Guide"
        description={`Prepare your documents before visiting our Parañaque admissions desk at ${campusInfo.address}.`}
        breadcrumbs={[{ label: "Admissions" }]}
      />

      {/* 3-Step Walk-In Process */}
      <section className="bg-surface-white py-14 lg:py-16">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border-hairline pb-5 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-[22px] font-semibold uppercase tracking-[0.08em] text-text-secondary lg:text-[26px]">
                3-Step Walk-In Process
              </h2>
              <p className="mt-1 text-[16px] text-text-secondary">
                No online login needed—admissions assistance is handled directly on campus.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 text-[14px] text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
                {campusInfo.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
                {campusInfo.officeHours.weekdays}
              </span>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {admissionsConfig.enrollmentSteps.map((item) => (
              <article
                key={item.step}
                className="border border-border-hairline bg-surface-stone p-6"
              >
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                  {item.step}
                </p>
                <h3 className="mt-2 font-serif text-[22px] font-semibold text-text-primary">
                  {item.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.65] text-text-secondary">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2026 Admission Perks & DepEd Voucher Benefits */}
      <section id="perks" className="border-t border-border-hairline bg-surface-stone py-14 lg:py-16">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="mb-8 max-w-3xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
              {admissionsConfig.perks2026.headline}
            </p>
            <h2 className="mt-1 font-serif text-[28px] font-semibold text-text-primary lg:text-[34px]">
              Tuition Benefits, DepEd Voucher &amp; Referral Perks
            </h2>
            <p className="mt-2 text-[16px] text-text-secondary">
              Updated 2026 admission grants, Senior High School voucher coverage, referral incentives, and classroom amenities at DCSA Parañaque.
            </p>
          </div>

          <AdmissionPerksGrid perks={admissionsConfig.perks2026} />
        </div>
      </section>

      {/* Interactive Requirements Checklist Tabs */}
      <section className="border-t border-border-hairline bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-[22px] font-semibold uppercase tracking-[0.08em] text-text-secondary lg:text-[26px]">
              Documentary Requirements Checklist
            </h2>
            <p className="mt-2 text-[16px] text-text-secondary">
              Select your incoming academic level to review standard credentials to bring on your campus visit.
            </p>
          </div>

          <AdmissionsTabs groups={admissionsConfig.requirementGroups} />
        </div>
      </section>

      {/* Official Uniform Guide */}
      <UniformGuideSection
        id="uniform-guide"
        surface="stone"
        actionHref="/campus-life"
        actionLabel="Explore Campus Life"
        uniformGuide={campusLifeConfig.uniformGuide}
      />

      {/* FAQ Section */}
      <section id="faq" className="bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-[22px] font-semibold uppercase tracking-[0.08em] text-text-secondary lg:text-[26px]">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-[16px] text-text-secondary">
              Quick answers for parents, Senior High transferees, and incoming BSIT freshmen.
            </p>
          </div>

          <FaqAccordion items={admissionsConfig.faqs} />

          {/* Facebook & Visit Callout */}
          <div className="mt-12 flex flex-col justify-between gap-6 border border-border-hairline bg-brand-blue p-8 text-text-inverse lg:flex-row lg:items-center">
            <div>
              <h3 className="font-serif text-[24px] font-semibold text-text-inverse">
                Have a Question About Schedules or Transferee Crediting?
              </h3>
              <p className="mt-1 text-[15px] text-text-inverse-muted">
                Reach our campus team via our Official Facebook Page or visit us in person along Sucat Road.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={campusInfo.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-blue"
              >
                Official Facebook
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/about#visit"
                className="border border-white/60 px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-blue"
              >
                Visit Campus
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
