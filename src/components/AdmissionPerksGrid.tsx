import Link from "next/link";
import { Award, Check, ChevronRight, Sparkles, Wifi, Wind } from "lucide-react";
import { ADMISSION_PERKS_2026, type AdmissionPerks2026 } from "@/data/admissions";

interface AdmissionPerksGridProps {
  perks?: AdmissionPerks2026;
  compact?: boolean;
  detailsHref?: string;
}

/**
 * Shared 2026 Admission, BSIT Tuition Waiver, DepEd Voucher, Early Bird, and
 * Bring-a-Friend perks displayed as an asymmetric ledger on `/` and full detail panels on `/admissions`.
 */
export function AdmissionPerksGrid({
  perks = ADMISSION_PERKS_2026,
  compact = false,
  detailsHref = "/admissions#perks",
}: AdmissionPerksGridProps = {}) {
  const {
    basicEdOffer,
    shsVoucher,
    bsitOffer = ADMISSION_PERKS_2026.bsitOffer,
    referralPerk,
    earlyBirdDiscounts = ADMISSION_PERKS_2026.earlyBirdDiscounts,
    amenities,
  } = perks;
  const voucherTerms = shsVoucher.terms ?? ADMISSION_PERKS_2026.shsVoucher.terms;

  if (compact) {
    const tuitionRows = [
      {
        level: basicEdOffer.level,
        accentClass: "text-brand-maroon",
        highlight: basicEdOffer.highlight,
        detail: basicEdOffer.detail,
        href: "/academics#basic-ed",
        cta: "Explore Kinder–10",
      },
      {
        level: shsVoucher.title,
        accentClass: "text-brand-blue",
        highlight: shsVoucher.highlights.join(" • "),
        detail:
          "Full scholarship with free uniform & ID, insurance, and allowance for Grade 10 public school completers (terms apply).",
        href: detailsHref,
        cta: "View Voucher Terms",
      },
      {
        level: bsitOffer.level,
        accentClass: "text-brand-blue",
        highlight: bsitOffer.highlight,
        detail: bsitOffer.detail,
        href: "/academics#college-bsit",
        cta: "Explore 4-Year BSIT",
      },
    ];

    return (
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-stretch">
        {/* Left: Unified Tuition & Voucher Specification Ledger */}
        <div className="divide-y divide-border-hairline border border-border-hairline bg-surface-white">
          {tuitionRows.map((row) => (
            <Link
              key={row.level}
              href={row.href}
              className="group flex flex-col justify-between gap-3 p-5 transition-colors duration-150 hover:bg-[#FAFAFA] active:scale-[0.99] sm:flex-row sm:items-center sm:p-6"
            >
              <div className="max-w-xl">
                <p className={`text-[14px] font-semibold ${row.accentClass}`}>{row.level}</p>
                <h4
                  data-tabular=""
                  className="mt-1 font-serif text-[20px] font-semibold leading-snug text-text-primary group-hover:text-brand-maroon lg:text-[21px]"
                >
                  {row.highlight}
                </h4>
                <p className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">
                  {row.detail}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-[14px] font-semibold text-brand-maroon group-hover:underline">
                <span>{row.cta}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        {/* Right: Bring-a-Friend, Early Bird Discounts & Campus Amenities */}
        <div className="flex flex-col justify-between gap-5 border-t-2 border-brand-maroon bg-surface-white p-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-maroon">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{referralPerk.title}</span>
            </p>
            <h4
              data-tabular=""
              className="mt-1 font-serif text-[24px] font-semibold leading-snug text-text-primary"
            >
              {referralPerk.highlight}
            </h4>
            <p data-tabular="" className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">
              {referralPerk.detail}
            </p>
            <Link
              href={detailsHref}
              className="mt-3 inline-flex min-h-[44px] items-center gap-1 text-[14px] font-semibold text-brand-maroon hover:underline sm:min-h-0"
            >
              <span>View Referral Info</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {earlyBirdDiscounts.length > 0 && (
            <div className="border-t border-border-hairline pt-4">
              <p className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-maroon">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Early Bird Enrollment Discounts</span>
              </p>
              <ul className="mt-2 space-y-1.5 text-[14.5px] text-text-primary">
                {earlyBirdDiscounts.map((discount) => (
                  <li key={discount} className="flex items-start gap-2">
                    <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-blue" aria-hidden="true" />
                    <span>{discount}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {amenities.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-hairline pt-4 text-[14.5px] font-semibold text-text-primary">
              {amenities.map((amenity, idx) => (
                <span key={amenity} className="inline-flex items-center gap-1.5">
                  {idx === 0 ? (
                    <Wind className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                  ) : (
                    <Wifi className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
                  )}
                  <span>{amenity}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <article className="border-t-2 border-brand-maroon bg-surface-white p-7">
          <p className="text-[14px] font-semibold text-brand-maroon">{basicEdOffer.level}</p>
          <h3 data-tabular="" className="mt-1.5 font-serif text-[23px] font-semibold leading-snug text-text-primary">
            {basicEdOffer.highlight}
          </h3>
          <p className="mt-2 text-[16px] leading-relaxed text-text-secondary">
            {basicEdOffer.detail}
          </p>
        </article>

        <article className="border-t-2 border-brand-blue bg-surface-white p-7">
          <p className="text-[14px] font-semibold text-brand-blue">{bsitOffer.level}</p>
          <h3 data-tabular="" className="mt-1.5 font-serif text-[23px] font-semibold leading-snug text-text-primary">
            {bsitOffer.highlight}
          </h3>
          <p className="mt-2 text-[16px] leading-relaxed text-text-secondary">
            {bsitOffer.detail}
          </p>
        </article>

        <article className="border-t-2 border-brand-blue bg-surface-white p-7">
          <p className="text-[14px] font-semibold text-brand-blue">{shsVoucher.title}</p>
          <p data-tabular="" className="mt-1.5 font-serif text-[22px] font-semibold leading-snug text-text-primary">
            {shsVoucher.highlights.join(" • ")}
          </p>
          <ul data-tabular="" className="mt-4 space-y-2 text-[15.5px] text-text-secondary">
            {shsVoucher.items.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-1 h-4 w-4 shrink-0 text-brand-blue" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {voucherTerms.length > 0 && (
            <div className="mt-4 border-t border-border-hairline pt-3 text-[14px] leading-snug text-text-secondary">
              <p className="font-semibold text-text-primary">Terms &amp; Conditions Apply:</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {voucherTerms.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ul>
            </div>
          )}
        </article>

        <article className="border-t-2 border-brand-maroon bg-surface-white p-7">
          <p className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-maroon">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{referralPerk.title}</span>
          </p>
          <h3 data-tabular="" className="mt-1.5 font-serif text-[23px] font-semibold leading-snug text-text-primary">
            {referralPerk.highlight}
          </h3>
          <p data-tabular="" className="mt-2 text-[16px] leading-relaxed text-text-secondary">
            {referralPerk.detail}
          </p>
        </article>
      </div>

      {(earlyBirdDiscounts.length > 0 || amenities.length > 0) && (
        <div className="border-t border-border-hairline pt-5">
          {earlyBirdDiscounts.length > 0 && (
            <div className="flex flex-col gap-2 lg:flex-row lg:items-baseline lg:gap-5">
              <p className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-brand-maroon">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Early Bird Enrollment Discounts</span>
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] font-medium text-text-primary">
                {earlyBirdDiscounts.map((discount) => (
                  <span key={discount} className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 shrink-0 text-brand-blue" aria-hidden="true" />
                    <span>{discount}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {amenities.length > 0 && (
            <div
              className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-semibold text-text-primary ${
                earlyBirdDiscounts.length > 0 ? "mt-3 border-t border-border-hairline/70 pt-3" : ""
              }`}
            >
              {amenities.map((amenity, idx) => (
                <span key={amenity} className="inline-flex items-center gap-2">
                  {idx === 0 ? (
                    <Wind className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                  ) : (
                    <Wifi className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
                  )}
                  <span>{amenity}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
