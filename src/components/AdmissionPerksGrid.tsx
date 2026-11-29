import Link from "next/link";
import type { ReactNode } from "react";
import { Award, Check, ChevronRight, Sparkles, Wifi, Wind } from "lucide-react";
import { ADMISSION_PERKS_2026, type AdmissionPerks2026 } from "@/data/admissions";

interface AdmissionPerksGridProps {
  perks?: AdmissionPerks2026;
  compact?: boolean;
  detailsHref?: string;
}

function PerkCardShell({
  href,
  ctaLabel,
  children,
}: {
  href?: string;
  ctaLabel?: string;
  children: ReactNode;
}) {
  if (!href) {
    return (
      <article className="border border-border-hairline bg-surface-white p-6">
        {children}
      </article>
    );
  }
  return (
    <Link
      href={href}
      className="group flex h-full flex-col justify-between border border-border-hairline bg-surface-white p-5 transition-colors duration-150 hover:border-brand-maroon"
    >
      <div>{children}</div>
      <p className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold uppercase tracking-[0.06em] text-brand-maroon group-hover:underline">
        <span>{ctaLabel ?? "View Details"}</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </p>
    </Link>
  );
}

/**
 * Shared 2026 Admission, BSIT Tuition Waiver, DepEd Voucher, Early Bird, and
 * Bring-a-Friend perks grid displayed across the homepage enrollment band and /admissions.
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
  const linkTarget = compact ? detailsHref : undefined;

  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <PerkCardShell href={linkTarget} ctaLabel="View Benefits">
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
            {basicEdOffer.level}
          </p>
          <h3 className="mt-1.5 font-serif text-[21px] font-semibold leading-snug text-text-primary lg:text-[22px]">
            {basicEdOffer.highlight}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary lg:text-[16px]">
            {basicEdOffer.detail}
          </p>
        </PerkCardShell>

        <PerkCardShell href={linkTarget} ctaLabel="View Voucher Terms">
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
            {shsVoucher.title}
          </p>
          <p className="mt-1.5 font-serif text-[20px] font-semibold leading-snug text-text-primary">
            {shsVoucher.highlights.join(" • ")}
          </p>
          {compact ? (
            <p className="mt-2 text-[15px] leading-relaxed text-text-secondary lg:text-[16px]">
              Full scholarship with free uniform &amp; ID, accident insurance, and student allowance.
            </p>
          ) : (
            <>
              <ul className="mt-3 space-y-1.5 text-[15px] text-text-secondary">
                {shsVoucher.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {voucherTerms.length > 0 && (
                <div className="mt-3 border-t border-border-hairline pt-2.5 text-[13.5px] leading-snug text-text-secondary">
                  <p className="font-semibold uppercase tracking-[0.06em] text-text-primary">
                    Terms &amp; Conditions Apply:
                  </p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {voucherTerms.map((term) => (
                      <li key={term}>{term}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </PerkCardShell>

        <PerkCardShell href={linkTarget} ctaLabel="View BSIT Waiver">
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
            {bsitOffer.level}
          </p>
          <h3 className="mt-1.5 font-serif text-[21px] font-semibold leading-snug text-text-primary lg:text-[22px]">
            {bsitOffer.highlight}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary lg:text-[16px]">
            {bsitOffer.detail}
          </p>
        </PerkCardShell>

        <PerkCardShell href={linkTarget} ctaLabel="View Referral Info">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {referralPerk.title}
          </p>
          <h3 className="mt-1.5 font-serif text-[21px] font-semibold leading-snug text-text-primary lg:text-[22px]">
            {referralPerk.highlight}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary lg:text-[16px]">
            {referralPerk.detail}
          </p>
        </PerkCardShell>
      </div>

      {earlyBirdDiscounts.length > 0 && (
        <div className="border border-border-hairline bg-surface-white px-5 py-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Early Bird Enrollment Discounts
          </p>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-[15px] font-medium text-text-primary">
            {earlyBirdDiscounts.map((discount) => (
              <span key={discount} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0 text-brand-blue" aria-hidden="true" />
                {discount}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-6 border border-border-hairline bg-surface-white px-5 py-3.5 text-[15px] font-semibold text-text-primary">
        {amenities.map((amenity, idx) => (
          <span key={amenity} className="inline-flex items-center gap-2">
            {idx === 0 ? (
              <Wind className="h-4 w-4 text-brand-blue" aria-hidden="true" />
            ) : (
              <Wifi className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
            )}
            {amenity}
          </span>
        ))}
      </div>
    </div>
  );
}
