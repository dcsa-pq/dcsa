import Link from "next/link";
import { ArrowRight, ChevronRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { AdmissionPerksGrid } from "@/components/AdmissionPerksGrid";
import { HomeScrollOrchestrator } from "@/components/HomeScrollOrchestrator";
import { HeroVideo } from "@/components/HeroVideo";
import { formatCampusEventsForDisplay } from "@/data/events";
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
  const sortedEvents = formatCampusEventsForDisplay(campusEvents);
  const homepageSteps = enrollmentSteps.map((step) => ({
    ...step,
    title:
      step.title === "Visit the DCSA Accounting Office"
        ? "Visit the Parañaque Admissions Desk"
        : step.title,
    description: step.description.replace(/\bthe checklist below\b/i, "the requirements checklist"),
  }));
  const phoneHref = campusInfo.phone
    ? `tel:${campusInfo.phone.replace(/[^0-9+]/g, "")}`
    : null;

  return (
    <HomeScrollOrchestrator>
      {/* 1. Full-Bleed Campus Hero — Fixed Viewport Backdrop & Centered Editorial Display */}
      <section
        data-scroll-hero=""
        className="relative flex min-h-[400px] w-full items-center justify-center overflow-hidden bg-[#131D20] [clip-path:inset(0)] sm:min-h-[460px] lg:min-h-[500px] xl:min-h-[580px]"
      >
        <div data-hero-backdrop="" className="pointer-events-none absolute inset-0 z-0 md:fixed">
          <HeroVideo
            videoUrl={campusInfo.heroVideoUrl}
            posterUrl={campusInfo.heroImageUrl}
            posterAlt={campusInfo.heroImageAlt}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_46%,rgba(10,16,22,0.68)_0%,rgba(10,16,22,0.44)_58%,rgba(10,16,22,0.22)_100%)]"
          />
        </div>
        <div
          data-scroll-hero-copy=""
          className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-col items-center px-4 py-12 text-center will-change-transform [text-shadow:0_2px_16px_rgba(0,0,0,0.62)] sm:py-16 lg:px-8 lg:py-20"
        >
          <h1 className="max-w-4xl font-serif text-[38px] font-bold leading-[1.08] tracking-tight text-text-inverse sm:text-[50px] lg:text-[56px] xl:text-[62px]">
            {campusInfo.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-[1.55] text-text-inverse-muted sm:text-[19px] lg:text-[20px]">
            {campusInfo.heroSubtitle ||
              "Kinder to Grade 10, Senior High School, and 4-Year BSIT."}
            <span className="mt-2 block text-[14px] font-medium tracking-[0.04em] text-white/85">
              Parañaque Campus · Sucat
            </span>
          </p>
        </div>
      </section>

      {/* 2. Solid Maroon 3-Button Action Strip */}
      <section
        aria-label="Primary campus actions"
        className="relative z-10 select-none border-b-[3px] border-brand-blue bg-brand-maroon py-5 lg:py-6"
      >
        <div className="mx-auto flex max-w-[1328px] flex-wrap items-center justify-center gap-3 px-4 sm:gap-4 lg:gap-6 lg:px-8">
          <Link
            href="/academics"
            className="inline-flex min-h-[44px] w-full items-center justify-center border border-white/85 px-7 py-3 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-maroon active:scale-[0.98] sm:w-auto lg:text-[15px]"
          >
            Explore Programs
          </Link>
          <Link
            href="/admissions"
            className="inline-flex min-h-[44px] w-full items-center justify-center border border-white/85 px-7 py-3 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-maroon active:scale-[0.98] sm:w-auto lg:text-[15px]"
          >
            Admission Requirements
          </Link>
          <Link
            href="/about#visit"
            className="inline-flex min-h-[44px] w-full items-center justify-center border border-white/85 px-7 py-3 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-maroon active:scale-[0.98] sm:w-auto lg:text-[15px]"
          >
            Visit Parañaque Campus
          </Link>
        </div>
      </section>

      {/* 3. Academic Pathways — Hairline Editorial Directory */}
      <section className="relative z-10 bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-serif text-[30px] font-semibold tracking-tight text-text-primary lg:text-[36px]">
              Academic Pathways
            </h2>
            <Link
              href="/academics"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-maroon hover:underline"
            >
              <span>Compare All Programs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div
            data-pathways-grid=""
            className="mt-8 grid divide-y divide-border-hairline border-y border-border-hairline lg:grid-cols-3 lg:divide-x lg:divide-y-0"
          >
            {pathways.map((pathway, idx) => (
              <article
                key={pathway.id}
                className="flex flex-col justify-between py-8 lg:px-8 lg:py-9 first:lg:pl-0 last:lg:pr-0"
              >
                <div>
                  <p
                    className={`text-[14px] font-semibold ${
                      idx === 1 ? "text-brand-blue" : "text-brand-maroon"
                    }`}
                  >
                    {pathway.levelLabel}
                  </p>
                  <h3 className="mt-2 font-serif text-[25px] font-semibold leading-snug text-text-primary lg:text-[26px]">
                    {pathway.title}
                  </h3>
                  <p className="mt-3 text-[17px] leading-[1.65] text-text-secondary">
                    {pathway.summary}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-border-hairline pt-4 text-[15px] text-text-secondary lg:text-[16px]">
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

                <div className="mt-6">
                  <Link
                    href={pathway.href}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-maroon hover:underline"
                  >
                    <span>Learn More</span>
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
          <div>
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
                className="inline-flex min-h-[44px] items-center gap-2 border border-white/85 px-7 py-3 text-[15px] font-semibold text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-brand-blue active:scale-[0.98]"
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
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-serif text-[30px] font-semibold tracking-tight text-text-primary lg:text-[36px]">
              Latest Campus News
            </h2>
            <Link
              href="/news-events"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-maroon hover:underline"
            >
              <span>See All News &amp; Advisories</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newsArticles.slice(0, 4).map((article) => (
              <article
                key={article.slug}
                className="group flex flex-col bg-brand-blue transition-transform duration-150 active:scale-[0.99]"
              >
                <Link
                  href={`/news-events/${article.slug}`}
                  className="flex h-full flex-col"
                >
                  <div
                    className={`overflow-hidden ${
                      article.imageContain
                        ? "border-b border-black/10 bg-[#F4F0EA] p-2.5"
                        : "bg-[#1b2b34]"
                    }`}
                  >
                    <img
                      src={article.image}
                      alt={article.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className={`aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03] ${
                        article.imageContain ? "object-contain" : "object-cover"
                      }`}
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5 text-text-inverse">
                    <div>
                      <p className="text-[13.5px] font-semibold text-text-inverse-muted">
                        {article.category}
                      </p>
                      <h3 className="mt-1.5 font-serif text-[19px] font-semibold leading-snug text-text-inverse group-hover:underline lg:text-[20px]">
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
        </div>
      </section>

      {/* 6. Distinctly Datamex Parañaque + Campus Life Strip */}
      <section className="relative z-10 border-y border-border-hairline bg-surface-stone py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <h2 className="font-serif text-[32px] font-semibold leading-tight text-brand-maroon lg:text-[40px]">
                Distinctly Datamex Parañaque
              </h2>
              <div className="mt-4 space-y-4 text-[18px] leading-[1.72] text-text-primary">
                {campusInfo.storyParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="mt-5">
                <Link
                  href="/about"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-maroon hover:underline"
                >
                  Learn More About DCSA Parañaque
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="border-t-2 border-brand-maroon bg-surface-white p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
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
                  <p data-tabular="" className="text-[14px] font-semibold text-brand-maroon">
                    Est. {campusInfo.establishedYear} · Campus Office Hours
                  </p>
                  <p data-tabular="" className="mt-1 font-serif text-[22px] font-semibold text-text-primary lg:text-[23px]">
                    {campusInfo.officeHours.weekdays}
                  </p>
                  <p data-tabular="" className="mt-1 text-[15px] text-text-secondary">
                    {campusInfo.officeHours.saturday}
                  </p>
                  <p className="mt-2.5 flex items-start gap-2 text-[15px] text-text-secondary">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-maroon"
                      aria-hidden="true"
                    />
                    <span>{campusInfo.address}</span>
                  </p>
                  {(phoneHref || campusInfo.email) && (
                    <div data-tabular="" className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border-hairline pt-3 text-[15px]">
                      {phoneHref && campusInfo.phone && (
                        <a
                          href={phoneHref}
                          className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brand-maroon hover:underline sm:min-h-0"
                        >
                          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{campusInfo.phone}</span>
                        </a>
                      )}
                      {campusInfo.email && (
                        <a
                          href={`mailto:${campusInfo.email}`}
                          className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brand-maroon hover:underline sm:min-h-0"
                        >
                          <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{campusInfo.email}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Portrait Strip */}
          <div className="mt-14">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="font-serif text-[22px] font-semibold text-text-primary lg:text-[24px]">
                Life at Our Sucat Campus
              </h3>
              <Link
                href="/campus-life"
                className="inline-flex min-h-[44px] items-center gap-1 text-[15px] font-semibold text-brand-maroon hover:underline"
              >
                Explore Campus Life
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className={`grid gap-5 ${getStripColsClass(campusLifeStrip.length)}`}>
              {campusLifeStrip.map((frame) => (
                <Link
                  key={frame.id}
                  href="/campus-life"
                  className="group block bg-surface-white transition-transform duration-150 active:scale-[0.99]"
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
                    <p className="font-serif text-[17px] font-semibold text-brand-maroon group-hover:underline">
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

      {/* 7A. Walk-In Enrollment Guide (Full-Bleed Paper-Grain Stone Band, No Box Nesting) */}
      <section
        data-admissions-guide=""
        className="dcsa-paper-grain relative z-10 overflow-hidden border-b border-border-hairline bg-surface-stone py-16 lg:py-20"
      >
        <div className="relative z-10 mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border-hairline pb-6 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-serif text-[30px] font-semibold tracking-tight text-text-primary lg:text-[36px]">
                How to Enroll at DCSA Parañaque
              </h2>
              <p className="mt-1.5 text-[15px] font-semibold text-brand-maroon">
                {perks2026.headline} · Free tuition pathways &amp; walk-in campus processing
              </p>
            </div>
            <Link
              href="/admissions"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-brand-maroon bg-brand-maroon px-6 py-3 text-[15px] font-semibold text-text-inverse transition-colors duration-150 hover:bg-brand-maroon-dark active:scale-[0.98]"
            >
              View Requirements Checklist
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div
            data-enrollment-steps=""
            className="grid divide-y divide-border-hairline border-b border-border-hairline md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {homepageSteps.map((item) => (
              <div
                key={item.step}
                className="py-7 md:px-7 first:md:pl-0 last:md:pr-0"
              >
                <p data-tabular="" className="text-[14px] font-semibold text-brand-blue">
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

          <div className="pt-8">
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <h3 className="font-serif text-[22px] font-semibold text-text-primary lg:text-[26px]">
                2026 Tuition, DepEd Voucher &amp; Referral Perks
              </h3>
              <Link
                href="/admissions#perks"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-maroon hover:underline sm:min-h-0"
              >
                Full Benefits Guide
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <AdmissionPerksGrid perks={perks2026} compact detailsHref="/admissions#perks" />
          </div>
        </div>
      </section>

      {/* 7B. Editorial Upcoming Events Date Ledger */}
      <section className="relative z-10 bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-serif text-[30px] font-semibold tracking-tight text-text-primary lg:text-[36px]">
              Upcoming Events
            </h2>
            <Link
              href="/news-events#events"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-maroon hover:underline"
            >
              <span>See Full Campus Calendar</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {sortedEvents.slice(0, 4).map((evt) => (
              <Link
                key={evt.id}
                href="/news-events#events"
                className="group block border-t-2 border-brand-maroon pt-5 transition-colors duration-150 hover:border-brand-blue active:scale-[0.99]"
              >
                <div data-tabular="" className="flex items-baseline gap-2.5">
                  <span className="font-serif text-[34px] font-semibold leading-none text-brand-maroon">
                    {evt.day}
                  </span>
                  <span className="text-[15px] font-semibold text-text-secondary">
                    {evt.month}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-[20px] font-semibold leading-snug text-text-primary group-hover:text-brand-maroon group-hover:underline">
                  {evt.title}
                </h3>

                <div data-tabular="" className="mt-3 space-y-1.5 text-[14.5px] text-text-secondary">
                  <p className="flex items-start gap-1.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-maroon" aria-hidden="true" />
                    <span>{evt.time}</span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-maroon"
                      aria-hidden="true"
                    />
                    <span>{evt.location}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </HomeScrollOrchestrator>
  );
}
