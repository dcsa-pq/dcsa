import Link from "next/link";
import { ArrowRight, Calendar, ChevronRight, Clock, MapPin } from "lucide-react";
import { AdmissionPerksGrid } from "@/components/AdmissionPerksGrid";
import { HomeScrollOrchestrator } from "@/components/HomeScrollOrchestrator";
import { HeroVideo } from "@/components/HeroVideo";
import {
  getAcademicsConfig,
  getAdmissionsConfig,
  getCampusLifeConfig,
  getCampusProfile,
  getPublicEvents,
  getPublicNews,
} from "@/lib/cms/queries";

function getStripColsClass(count: number): string {
  if (count <= 2) return "sm:grid-cols-2";
  if (count === 3) return "sm:grid-cols-2 lg:grid-cols-3";
  if (count === 4) return "sm:grid-cols-2 lg:grid-cols-4";
  return "sm:grid-cols-2 lg:grid-cols-5";
}

export default async function HomePage() {
  const [campusInfo, admissionsConfig, academicsConfig, campusLifeConfig, newsArticles, campusEvents] =
    await Promise.all([
      getCampusProfile(),
      getAdmissionsConfig(),
      getAcademicsConfig(),
      getCampusLifeConfig(),
      getPublicNews(),
      getPublicEvents(),
    ]);

  const { pathways, bsitProgram } = academicsConfig;
  const { enrollmentSteps, perks2026 } = admissionsConfig;
  const { campusLifeStrip } = campusLifeConfig;

  return (
    <HomeScrollOrchestrator>
      {/* 1. Full-Bleed Campus Hero — Fixed Viewport Backdrop & Centered Editorial Display */}
      <section
        data-scroll-hero=""
        className="relative flex min-h-[520px] w-full items-center justify-center overflow-hidden bg-[#131D20] [clip-path:inset(0)] lg:min-h-[660px]"
      >
        <div data-hero-backdrop="" className="pointer-events-none absolute inset-0 z-0 md:fixed">
          <HeroVideo
            videoUrl={campusInfo.heroVideoUrl}
            posterUrl={campusInfo.heroImageUrl}
            posterAlt={campusInfo.heroImageAlt}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_46%,rgba(12,20,26,0.56)_0%,rgba(12,20,26,0.32)_56%,rgba(12,20,26,0.16)_100%)]"
          />
        </div>
        <div
          data-scroll-hero-copy=""
          className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-col items-center px-4 py-16 text-center will-change-transform [text-shadow:0_2px_14px_rgba(0,0,0,0.55)] lg:px-8 lg:py-24"
        >
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-white/90 sm:text-[14px]">
            Parañaque Campus
          </p>
          <h1 className="mt-3 max-w-4xl font-serif text-[38px] font-bold leading-[1.08] tracking-tight text-text-inverse sm:text-[52px] lg:text-[62px]">
            {campusInfo.heroTitle}
          </h1>
          {campusInfo.heroSubtitle && (
            <p className="mt-5 max-w-2xl text-[18px] leading-[1.6] text-text-inverse-muted lg:text-[20px]">
              {campusInfo.heroSubtitle}
            </p>
          )}
        </div>
      </section>

      {/* 2. Solid Maroon 3-Button Action Strip */}
      <section
        aria-label="Primary campus actions"
        className="relative z-10 select-none border-b-[3px] border-brand-blue bg-brand-maroon py-6 lg:py-7"
      >
        <div className="mx-auto flex max-w-[1328px] flex-wrap items-center justify-center gap-4 px-4 lg:gap-6 lg:px-8">
          <Link
            href="/academics"
            className="border border-white/85 px-7 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-maroon lg:text-[15px]"
          >
            Explore Programs
          </Link>
          <Link
            href="/admissions"
            className="border border-white/85 px-7 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-maroon lg:text-[15px]"
          >
            Admission Requirements
          </Link>
          <Link
            href="/about#visit"
            className="border border-white/85 px-7 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-maroon lg:text-[15px]"
          >
            Visit Parañaque Campus
          </Link>
        </div>
      </section>

      {/* 3. Academic Pathways Band */}
      <section className="relative z-10 bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div data-scroll-heading="" className="text-center">
            <h2 className="text-[24px] font-semibold uppercase tracking-[0.07em] text-text-secondary lg:text-[28px]">
              Academic Pathways
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {pathways.map((pathway) => (
              <article
                key={pathway.id}
                data-scroll-card=""
                className="flex flex-col justify-between border border-border-hairline bg-surface-white p-7"
              >
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                    {pathway.levelLabel}
                  </p>
                  <h3 className="mt-2 font-serif text-[25px] font-semibold leading-snug text-brand-maroon lg:text-[26px]">
                    {pathway.title}
                  </h3>
                  <p className="mt-3 text-[17px] leading-[1.65] text-text-primary">
                    {pathway.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-border-hairline pt-4 text-[15px] text-text-secondary lg:text-[16px]">
                    {pathway.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <ChevronRight
                          className="mt-1 h-4 w-4 shrink-0 text-brand-maroon"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <Link
                    href={pathway.href}
                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:underline"
                  >
                    Learn More
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Flagship 4-Year BSIT Spotlight Band (DCSA Crest Blue) */}
      <section data-scroll-bsit="" className="dcsa-blue-hatch relative z-10 bg-brand-blue py-16 text-text-inverse lg:py-22">
        <div className="mx-auto grid max-w-[1328px] items-center gap-10 px-4 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
          <div data-scroll-heading="">
            <h2 className="font-serif text-[34px] font-semibold leading-[1.12] text-text-inverse lg:text-[46px]">
              {bsitProgram.title}
            </h2>
            <p className="mt-4 max-w-2xl text-[18px] leading-[1.7] text-text-inverse-muted lg:text-[19px]">
              {bsitProgram.overview}
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {bsitProgram.coreCompetencies.map((comp) => (
                <li
                  key={comp}
                  className="flex items-start gap-2 text-[16px] text-text-inverse"
                >
                  <ChevronRight
                    className="mt-1 h-4 w-4 shrink-0 text-text-inverse-muted"
                    aria-hidden="true"
                  />
                  <span>{comp}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link
                href="/academics#college-bsit"
                className="inline-flex items-center gap-2 border border-white/85 px-7 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-blue lg:text-[15px]"
              >
                Explore 4-Year BSIT Curriculum
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="overflow-hidden border border-white/15 bg-[#1f2930]">
            <img
              data-scroll-parallax=""
              src="/images/bsit-lab.jpg"
              alt="BSIT college students collaborating at computer laboratory workstations"
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full scale-105 object-cover will-change-transform"
            />
          </div>
        </div>
      </section>

      {/* 5. Latest Campus News Grid */}
      <section className="relative z-10 overflow-hidden bg-[#F7F7F7] py-16 lg:py-20">
        <div
          aria-hidden="true"
          data-crest-watermark=""
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          <img
            src="/images/dcsa-crest-watermark.png"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute -right-28 top-6 w-[440px] max-w-none opacity-[0.06] sm:-right-20 sm:w-[540px] lg:-right-12 lg:-top-4 lg:w-[640px] xl:right-[-2%] xl:-top-6 xl:w-[680px]"
          />
        </div>
        <div className="relative z-10 mx-auto max-w-[1328px] px-4 lg:px-8">
          <h2
            data-scroll-heading=""
            className="text-center text-[24px] font-semibold uppercase tracking-[0.07em] text-text-secondary lg:text-[28px]"
          >
            Latest Campus News
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newsArticles.slice(0, 4).map((article) => (
              <article
                key={article.slug}
                data-scroll-card=""
                className="group flex flex-col bg-brand-blue"
              >
                <Link
                  href={`/news-events/${article.slug}`}
                  className="flex h-full flex-col"
                >
                  <div
                    className={`overflow-hidden ${
                      article.imageContain ? "bg-[#F6F3EC]" : "bg-[#1b2b34]"
                    }`}
                  >
                    <img
                      src={article.image}
                      alt={article.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className={`aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03] ${
                        article.imageContain ? "object-contain p-1" : "object-cover"
                      }`}
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5 text-text-inverse">
                    <div>
                      <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse-muted">
                        {article.category}
                      </p>
                      <h3 className="mt-2 font-serif text-[19px] font-semibold leading-snug text-text-inverse group-hover:underline lg:text-[20px]">
                        {article.title}
                      </h3>
                    </div>
                    <p className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-text-inverse-muted">
                      Read Update
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </p>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/news-events"
              className="inline-block border border-brand-maroon px-7 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon transition-colors duration-150 hover:bg-brand-maroon hover:text-text-inverse lg:text-[15px]"
            >
              See All News &amp; Advisories
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Distinctly Datamex Parañaque + Campus Life Strip */}
      <section className="relative z-10 border-y border-border-hairline bg-surface-stone py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div data-scroll-heading="">
              <h2 className="font-serif text-[34px] font-normal leading-tight text-brand-maroon lg:text-[40px]">
                Distinctly Datamex Parañaque
              </h2>
              <div className="mt-4 space-y-4 text-[18px] leading-[1.72] text-text-primary">
                {campusInfo.storyParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="mt-6">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:underline"
                >
                  Learn More About DCSA Parañaque
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div data-scroll-card="" className="border border-border-hairline bg-surface-white p-8">
              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <img
                  src="/images/dcsa-crest.png"
                  alt="Official DCSA EST 2010 Heraldic Shield Crest"
                  width={96}
                  height={96}
                  loading="lazy"
                  decoding="async"
                  className="h-24 w-24 shrink-0 object-contain"
                />
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                    Est. {campusInfo.establishedYear} • Campus Office Hours
                  </p>
                  <p className="mt-1 font-serif text-[22px] font-semibold text-text-primary lg:text-[23px]">
                    {campusInfo.officeHours.weekdays}
                  </p>
                  <p className="mt-1 text-[15px] text-text-secondary">
                    {campusInfo.officeHours.saturday}
                  </p>
                  <p className="mt-2.5 flex items-start gap-2 text-[15px] text-text-secondary">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-maroon"
                      aria-hidden="true"
                    />
                    <span>{campusInfo.address}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Portrait Strip */}
          <div className="mt-14">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="text-[16px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
                Life at Our Sucat Campus
              </h3>
              <Link
                href="/campus-life"
                className="inline-flex items-center gap-1 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:underline"
              >
                Explore Campus Life
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className={`grid gap-4 ${getStripColsClass(campusLifeStrip.length)}`}>
              {campusLifeStrip.map((frame) => (
                <Link
                  key={frame.id}
                  href="/campus-life"
                  data-scroll-card=""
                  className="group block border border-border-hairline bg-surface-white"
                >
                  <div className="overflow-hidden">
                    <img
                      src={frame.image}
                      alt={frame.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <p className="font-serif text-[17px] font-semibold text-brand-maroon">
                      {frame.title}
                    </p>
                    <p className="mt-1 text-[14px] leading-snug text-text-secondary">
                      {frame.caption}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Walk-In Enrollment Guide + Upcoming Events */}
      <section className="relative z-10 bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div
            data-admissions-guide=""
            className="dcsa-paper-grain relative overflow-hidden border border-border-hairline bg-surface-stone p-7 lg:p-10"
          >
            <div className="relative z-10">
            <div data-scroll-heading="" className="flex flex-col justify-between gap-4 border-b border-border-hairline pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                  {perks2026.headline}
                </p>
                <h2 className="mt-1 font-serif text-[30px] font-semibold text-text-primary lg:text-[36px]">
                  How to Enroll at DCSA Parañaque
                </h2>
              </div>
              <Link
                href="/admissions"
                className="inline-flex items-center gap-2 border border-brand-maroon bg-brand-maroon px-6 py-3 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-brand-maroon-dark"
              >
                View Requirements Checklist
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {enrollmentSteps.map((item) => (
                <div
                  key={item.step}
                  data-scroll-card=""
                  className="border border-border-hairline bg-surface-white p-6"
                >
                  <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
                    {item.step}
                  </p>
                  <h3 className="mt-1.5 font-serif text-[21px] font-semibold text-text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-border-hairline pt-7">
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <h3 className="font-serif text-[22px] font-semibold text-text-primary lg:text-[24px]">
                  2026 Tuition, DepEd Voucher &amp; Referral Perks
                </h3>
                <Link
                  href="/admissions#perks"
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:underline"
                >
                  Full Benefits Guide
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <AdmissionPerksGrid perks={perks2026} compact detailsHref="/admissions#perks" />
            </div>
            </div>
          </div>

          {/* 4-Column Upcoming Events */}
          <div className="mt-16">
            <h2
              data-scroll-heading=""
              className="text-center text-[24px] font-semibold uppercase tracking-[0.07em] text-text-secondary lg:text-[28px]"
            >
              Upcoming Events
            </h2>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {campusEvents.slice(0, 4).map((evt) => (
                <article
                  key={evt.id}
                  data-scroll-card=""
                  className="flex flex-col justify-between border border-border-hairline bg-surface-white p-6 text-center"
                >
                  <div>
                    <div className="mx-auto w-24 border-b border-border-hairline pb-3">
                      <span className="block text-[14px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
                        {evt.month}
                      </span>
                      <span className="block font-serif text-[36px] font-semibold leading-none text-brand-maroon">
                        {evt.day}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-[20px] font-semibold leading-snug text-text-primary">
                      {evt.title}
                    </h3>
                  </div>

                  <div className="mt-4 space-y-1.5 text-[14px] text-text-secondary">
                    <p className="inline-flex items-center justify-center gap-1.5">
                      <Clock className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
                      <span>{evt.time}</span>
                    </p>
                    <p className="flex items-center justify-center gap-1.5">
                      <Calendar className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
                      <span>{evt.location}</span>
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/news-events#events"
                className="inline-block border border-brand-blue px-7 py-3.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-blue transition-colors duration-150 hover:bg-brand-blue hover:text-text-inverse lg:text-[15px]"
              >
                See Full Campus Calendar
              </Link>
            </div>
          </div>
        </div>
      </section>
    </HomeScrollOrchestrator>
  );
}
