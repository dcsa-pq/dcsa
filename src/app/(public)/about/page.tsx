import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Compass, ExternalLink, MapPin, Phone } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StructuredStatement } from "@/components/StructuredStatement";
import { getCampusProfile, getPublicLeadership } from "@/lib/cms/queries";

export const metadata: Metadata = {
  title: "About & Visit Parañaque",
  description:
    "Learn about Datamex College of Saint Adeline – Parañaque, our mission and vision, and directions to our campus at 8167 – Datamex Compound, Dr. A. Santos Ave., Sucat.",
};

export default async function AboutPage() {
  const [campusInfo, campusLeadership] = await Promise.all([
    getCampusProfile(),
    getPublicLeadership(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow={`${campusInfo.institutionType} • Est. ${campusInfo.establishedYear}`}
        title={`About ${campusInfo.shortName}`}
        description={`Guided by our commitment that "${campusInfo.motto}", ${campusInfo.name} serves families and aspiring IT professionals in southern Metro Manila.`}
        breadcrumbs={[{ label: "About & Visit" }]}
      />

      {/* Institutional Story */}
      <section className="bg-surface-white py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1328px] items-center gap-10 px-4 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
          <div>
            <h2 className="font-serif text-[30px] font-semibold text-brand-maroon lg:text-[36px]">
              {campusInfo.storyTitle}
            </h2>
            <div className="mt-4 space-y-4 text-[17px] leading-[1.7] text-text-primary">
              {campusInfo.storyParagraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>

          <div className="border border-border-hairline bg-surface-stone p-8 text-center">
            <img
              src="/images/dcsa-crest.png"
              alt="Datamex College of Saint Adeline Crest"
              className="mx-auto h-32 w-32 object-contain"
            />
            <p className="mt-4 font-serif text-[22px] font-semibold text-brand-maroon">
              {campusInfo.name}
            </p>
            <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
              {campusInfo.institutionType} • Est. {campusInfo.establishedYear}
            </p>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Core Values */}
      <section
        id="mission-vision"
        className="border-y border-border-hairline bg-surface-stone py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="border border-border-hairline bg-surface-white p-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                Our Mission
              </p>
              <h2 className="mt-2 font-serif text-[26px] font-semibold text-text-primary">
                Purposeful Education for Every Learner
              </h2>
              <StructuredStatement
                text={campusInfo.mission}
                accent="maroon"
                className="mt-3"
              />
            </article>

            <article className="border border-border-hairline bg-surface-white p-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                Our Vision
              </p>
              <h2 className="mt-2 font-serif text-[26px] font-semibold text-text-primary">
                Confidence for College &amp; Career
              </h2>
              <StructuredStatement
                text={campusInfo.vision}
                accent="blue"
                className="mt-3"
              />
            </article>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {campusInfo.coreValues.map((value) => (
              <article
                key={value.title}
                className="border border-border-hairline bg-surface-white p-6"
              >
                <h3 className="font-serif text-[20px] font-semibold text-brand-maroon">
                  {value.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
                  {value.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* School Leadership & Faculty */}
      <section id="leadership" className="bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
              Basic Education &amp; Senior High School
            </p>
            <h2 className="mt-2 font-serif text-[30px] font-semibold text-text-primary lg:text-[36px]">
              School Leadership &amp; Faculty
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-text-secondary">
              Meet the campus administrators, coordinators, and teaching faculty guiding learners at {campusInfo.name}.
            </p>
          </div>

          <div className="mt-10 space-y-10">
            <div>
              <h3 className="border-b border-border-hairline pb-2.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                Campus Administration
              </h3>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {campusLeadership.administration.map((member) => (
                  <article
                    key={`${member.name}-${member.role}`}
                    className="border border-border-hairline bg-surface-stone p-5"
                  >
                    <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                      {member.role}
                    </p>
                    <h4 className="mt-1.5 font-serif text-[18px] font-semibold leading-snug text-text-primary">
                      {member.name}
                    </h4>
                  </article>
                ))}
              </div>
            </div>

            <div>
              <h3 className="border-b border-border-hairline pb-2.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                Academic Coordinators
              </h3>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {campusLeadership.coordinators.map((member) => (
                  <article
                    key={`${member.name}-${member.role}`}
                    className="border border-border-hairline bg-surface-stone p-5"
                  >
                    <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                      {member.role}
                    </p>
                    <h4 className="mt-1.5 font-serif text-[18px] font-semibold leading-snug text-text-primary">
                      {member.name}
                    </h4>
                  </article>
                ))}
              </div>
            </div>

            <div>
              <h3 className="border-b border-border-hairline pb-2.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                Basic Education &amp; Senior High School Faculty
              </h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {campusLeadership.faculty.map((member) => (
                  <article
                    key={`${member.name}-${member.role}`}
                    className="border border-border-hairline bg-surface-white p-5"
                  >
                    <h4 className="font-serif text-[17px] font-semibold leading-snug text-text-primary">
                      {member.name}
                    </h4>
                    <p className="mt-1.5 text-[13px] text-text-secondary">
                      {member.role}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visit Parañaque Campus */}
      <section id="visit" className="border-t border-border-hairline bg-surface-stone py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
              Location &amp; Contact Channels
            </p>
            <h2 className="mt-2 font-serif text-[30px] font-semibold text-text-primary lg:text-[36px]">
              Visit Our Parañaque Campus
            </h2>
            <p className="mt-3 text-[17px] leading-[1.7] text-text-secondary">
              Walk-in visitors and prospective families are welcome during campus office hours.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <div className="border border-border-hairline bg-surface-white p-7 lg:p-8">
              <h3 className="font-serif text-[22px] font-semibold text-brand-maroon">
                Campus Address &amp; Office Hours
              </h3>

              <div className="mt-5 space-y-4 text-[16px] text-text-primary">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-brand-maroon" aria-hidden="true" />
                  <span>
                    <strong className="block">{campusInfo.address}</strong>
                    <span className="text-[15px] text-text-secondary">
                      {campusInfo.cityProvince}
                    </span>
                  </span>
                </p>

                <p className="flex items-start gap-3">
                  <Clock className="mt-1 h-5 w-5 shrink-0 text-brand-maroon" aria-hidden="true" />
                  <span>
                    <strong className="block">{campusInfo.officeHours.weekdays}</strong>
                    <span className="block text-[15px] text-text-secondary">
                      {campusInfo.officeHours.saturday}
                    </span>
                    <span className="mt-1 block text-[14px] text-text-secondary">
                      {campusInfo.officeHours.note}
                    </span>
                  </span>
                </p>

                {campusInfo.phone && (
                  <p className="flex items-center gap-3">
                    <Phone className="h-5 w-5 shrink-0 text-brand-maroon" aria-hidden="true" />
                    <a
                      href={`tel:${campusInfo.phone.replace(/[^+\d]/g, "")}`}
                      className="font-semibold text-brand-maroon hover:underline"
                    >
                      {campusInfo.phone}
                    </a>
                  </p>
                )}

                {campusInfo.email && (
                  <p>
                    <a href={`mailto:${campusInfo.email}`} className="font-semibold text-brand-maroon hover:underline">
                      {campusInfo.email}
                    </a>
                  </p>
                )}
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={campusInfo.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-brand-maroon bg-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-brand-maroon-dark"
                >
                  Open in Google Maps
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={campusInfo.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-brand-blue bg-surface-white px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue transition-colors duration-150 hover:bg-brand-blue hover:text-text-inverse"
                >
                  Official Facebook Page
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="border border-border-hairline bg-surface-white p-7 lg:p-8">
              <h3 className="flex items-center gap-2 font-serif text-[22px] font-semibold text-brand-blue">
                <Compass className="h-5 w-5" aria-hidden="true" />
                Commuting &amp; Landmarks
              </h3>
              <ul className="mt-5 space-y-3 text-[16px] leading-[1.65] text-text-primary">
                {campusInfo.commuteLandmarks.map((tip) => (
                  <li key={tip} className="border-l-2 border-border-hairline pl-4">
                    {tip}
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-border-hairline pt-6">
                <p className="text-[15px] text-text-secondary">
                  Planning to enroll a learner or transfer college units?
                </p>
                <Link
                  href="/admissions"
                  className="mt-2 inline-block text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:underline"
                >
                  Review Walk-In Requirements First
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
