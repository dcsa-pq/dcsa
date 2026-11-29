import Link from "next/link";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { CAMPUS_INFO } from "@/data/campus";
import type { CampusProfilePayload } from "@/lib/cms/schemas";

interface SiteFooterProps {
  campusInfo?: Pick<
    CampusProfilePayload,
    | "name"
    | "institutionType"
    | "establishedYear"
    | "address"
    | "officeHours"
    | "phone"
    | "email"
    | "facebookUrl"
    | "mapsUrl"
    | "motto"
  >;
}

export function SiteFooter({ campusInfo = CAMPUS_INFO }: SiteFooterProps = {}) {
  return (
    <footer className="dcsa-footer-weave relative overflow-hidden border-t-4 border-brand-blue bg-surface-charcoal text-text-inverse">
      <div
        aria-hidden="true"
        data-footer-watermark=""
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <img
          src="/images/dcsa-crest-watermark.png"
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute -bottom-16 -right-12 w-[320px] max-w-none brightness-0 invert opacity-[0.045] sm:w-[360px] lg:-bottom-20 lg:-right-8 lg:w-[400px]"
        />
      </div>
      <div className="relative z-10 mx-auto max-w-[1328px] px-4 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          {/* Campus Brand & Verified Address */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src="/images/dcsa-crest.png"
                alt="Datamex College of Saint Adeline Crest"
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
                className="h-16 w-16 shrink-0 object-contain"
              />
              <div>
                <p className="font-serif text-[22px] font-semibold leading-snug text-text-inverse">
                  {campusInfo.name}
                </p>
                <p className="text-[13px] uppercase tracking-[0.08em] text-text-inverse-muted">
                  {campusInfo.institutionType} • Est. {campusInfo.establishedYear}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-[15px] text-text-inverse-muted">
              <p className="flex items-start gap-2">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-text-inverse" aria-hidden="true" />
                <span>{campusInfo.address}</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-text-inverse" aria-hidden="true" />
                <span>
                  {campusInfo.officeHours.weekdays} • {campusInfo.officeHours.saturday}
                </span>
              </p>
              {campusInfo.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-text-inverse" aria-hidden="true" />
                  <a
                    href={`tel:${campusInfo.phone.replace(/[^+\d]/g, "")}`}
                    className="hover:underline"
                  >
                    {campusInfo.phone}
                  </a>
                </p>
              )}
              {campusInfo.email && (
                <p>
                  <a href={`mailto:${campusInfo.email}`} className="hover:underline">
                    {campusInfo.email}
                  </a>
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={campusInfo.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/60 px-3.5 py-2 text-[14px] font-semibold uppercase tracking-[0.06em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-surface-charcoal"
              >
                Official Facebook
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={campusInfo.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/40 px-3.5 py-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-inverse transition-colors duration-150 hover:bg-surface-white hover:text-surface-charcoal"
              >
                Google Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Academics & Admissions */}
          <div>
            <h2 className="border-b border-white/20 pb-2 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse">
              Academics &amp; Admissions
            </h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-text-inverse-muted">
              <li>
                <Link href="/academics#basic-ed" className="hover:text-text-inverse hover:underline">
                  Basic Education (Kinder – Grade 10)
                </Link>
              </li>
              <li>
                <Link href="/academics#senior-high" className="hover:text-text-inverse hover:underline">
                  Senior High School (ICT, ABM, HUMSS, GAS, HE)
                </Link>
              </li>
              <li>
                <Link href="/academics#college-bsit" className="hover:text-text-inverse hover:underline">
                  College: 4-Year BS Information Technology
                </Link>
              </li>
              <li>
                <Link href="/admissions" className="hover:text-text-inverse hover:underline">
                  Walk-In Admission Requirements
                </Link>
              </li>
              <li>
                <Link href="/admissions#faq" className="hover:text-text-inverse hover:underline">
                  Admissions FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Campus & Updates */}
          <div>
            <h2 className="border-b border-white/20 pb-2 text-[14px] font-semibold uppercase tracking-[0.08em] text-text-inverse">
              Parañaque Campus
            </h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-text-inverse-muted">
              <li>
                <Link href="/campus-life" className="hover:text-text-inverse hover:underline">
                  Campus Life &amp; Computer Laboratories
                </Link>
              </li>
              <li>
                <Link href="/news-events" className="hover:text-text-inverse hover:underline">
                  Campus News &amp; Advisories
                </Link>
              </li>
              <li>
                <Link href="/news-events#events" className="hover:text-text-inverse hover:underline">
                  Upcoming School Events
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-text-inverse hover:underline">
                  About DCSA Parañaque
                </Link>
              </li>
              <li>
                <Link href="/about#visit" className="hover:text-text-inverse hover:underline">
                  Visit &amp; Commute Guide
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/20 pt-6 text-[14px] text-text-inverse-muted md:flex-row md:items-center">
          <p className="italic">
            &ldquo;{campusInfo.motto}&rdquo; — Serving Parañaque City learners from Kinder through 4-Year BSIT.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/admin" className="text-text-inverse-muted/80 hover:text-text-inverse hover:underline">
              Staff Admin
            </Link>
            <p>© 2026 {campusInfo.name}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
