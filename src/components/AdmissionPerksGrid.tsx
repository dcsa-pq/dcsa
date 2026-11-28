import { Check, Sparkles, Wifi, Wind } from "lucide-react";
import { ADMISSION_PERKS_2026, type AdmissionPerks2026 } from "@/data/admissions";

interface AdmissionPerksGridProps {
  perks?: AdmissionPerks2026;
}

/**
 * Shared 2026 Admission, DepEd Voucher, and Bring-a-Friend perks grid
 * displayed across the homepage enrollment band and /admissions.
 */
export function AdmissionPerksGrid({ perks = ADMISSION_PERKS_2026 }: AdmissionPerksGridProps = {}) {
  const { basicEdOffer, shsVoucher, referralPerk, amenities } = perks;

  return (
    <div className="space-y-4">
      <div className="grid gap-5 lg:grid-cols-3">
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
          <p className="mt-1.5 font-serif text-[19px] font-semibold text-text-primary">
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

      <div className="flex flex-wrap items-center gap-6 border border-border-hairline bg-surface-white px-5 py-3.5 text-[14px] font-semibold text-text-primary">
        <span className="inline-flex items-center gap-2">
          <Wind className="h-4 w-4 text-brand-blue" aria-hidden="true" />
          {amenities[0]}
        </span>
        <span className="inline-flex items-center gap-2">
          <Wifi className="h-4 w-4 text-brand-maroon" aria-hidden="true" />
          {amenities[1]}
        </span>
      </div>
    </div>
  );
}
