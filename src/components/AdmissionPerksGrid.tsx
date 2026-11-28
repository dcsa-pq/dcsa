import { Award, Check, Sparkles, Wifi, Wind } from "lucide-react";
import { ADMISSION_PERKS_2026, type AdmissionPerks2026 } from "@/data/admissions";

interface AdmissionPerksGridProps {
  perks?: AdmissionPerks2026;
}

/**
 * Shared 2026 Admission, BSIT Tuition Waiver, DepEd Voucher, Early Bird, and
 * Bring-a-Friend perks grid displayed across the homepage enrollment band and /admissions.
 */
export function AdmissionPerksGrid({ perks = ADMISSION_PERKS_2026 }: AdmissionPerksGridProps = {}) {
  const {
    basicEdOffer,
    shsVoucher,
    bsitOffer = ADMISSION_PERKS_2026.bsitOffer,
    referralPerk,
    earlyBirdDiscounts = ADMISSION_PERKS_2026.earlyBirdDiscounts,
    amenities,
  } = perks;
  const voucherTerms = shsVoucher.terms ?? ADMISSION_PERKS_2026.shsVoucher.terms;

  return (
    <div className="space-y-4">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <article className="border border-border-hairline bg-surface-white p-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
            {basicEdOffer.level}
          </p>
          <h3 className="mt-1.5 font-serif text-[21px] font-semibold text-text-primary">
            {basicEdOffer.highlight}
          </h3>
          <p className="mt-2 text-[15px] text-text-secondary">{basicEdOffer.detail}</p>
        </article>

        <article className="border border-border-hairline bg-surface-white p-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
            {shsVoucher.title}
          </p>
          <p className="mt-1.5 font-serif text-[18px] font-semibold text-text-primary">
            {shsVoucher.highlights.join(" • ")}
          </p>
          <ul className="mt-3 space-y-1.5 text-[14px] text-text-secondary">
            {shsVoucher.items.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {voucherTerms.length > 0 && (
            <div className="mt-3 border-t border-border-hairline pt-2.5 text-[12.5px] leading-snug text-text-secondary">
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
        </article>

        <article className="border border-border-hairline bg-surface-white p-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
            {bsitOffer.level}
          </p>
          <h3 className="mt-1.5 font-serif text-[21px] font-semibold text-text-primary">
            {bsitOffer.highlight}
          </h3>
          <p className="mt-2 text-[15px] text-text-secondary">{bsitOffer.detail}</p>
        </article>

        <article className="border border-border-hairline bg-surface-white p-6">
          <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {referralPerk.title}
          </p>
          <h3 className="mt-1.5 font-serif text-[21px] font-semibold text-text-primary">
            {referralPerk.highlight}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            {referralPerk.detail}
          </p>
        </article>
      </div>

      {earlyBirdDiscounts.length > 0 && (
        <div className="border border-border-hairline bg-surface-white px-5 py-4">
          <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Early Bird Enrollment Discounts
          </p>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-[14px] font-medium text-text-primary">
            {earlyBirdDiscounts.map((discount) => (
              <span key={discount} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0 text-brand-blue" aria-hidden="true" />
                {discount}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-6 border border-border-hairline bg-surface-white px-5 py-3.5 text-[14px] font-semibold text-text-primary">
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
