import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CAMPUS_INFO, type UniformGuide } from "@/data/campus";

interface UniformGuideSectionProps {
  id?: string;
  surface?: "white" | "stone";
  actionHref?: string;
  actionLabel?: string;
  uniformGuide?: UniformGuide;
}

/**
 * Shared Senior High School & College uniform showcase consuming verified campus data.
 */
export function UniformGuideSection({
  id = "uniform-guide",
  surface = "white",
  actionHref,
  actionLabel,
  uniformGuide = CAMPUS_INFO.uniformGuide,
}: UniformGuideSectionProps) {
  const isStone = surface === "stone";

  return (
    <section
      id={id}
      className={
        isStone
          ? "border-y border-border-hairline bg-surface-stone py-16 lg:py-20"
          : "bg-surface-white py-16 lg:py-20"
      }
    >
      <div className="mx-auto grid max-w-[1328px] items-center gap-10 px-4 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        <div className="border border-border-hairline bg-surface-white p-3">
          <img
            src={uniformGuide.image}
            alt={uniformGuide.imageAlt}
            loading="lazy"
            decoding="async"
            className="mx-auto aspect-square w-full max-w-[520px] object-contain"
          />
        </div>

        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
            {uniformGuide.eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-[32px] font-semibold leading-snug text-text-primary lg:text-[40px]">
            {uniformGuide.title}
          </h2>
          <p className="mt-3 text-[18px] leading-[1.72] text-text-secondary">
            {uniformGuide.description}
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {uniformGuide.levels.map((level) => (
              <div
                key={level.label}
                className={`border border-border-hairline p-5 ${
                  isStone ? "bg-surface-white" : "bg-surface-stone"
                }`}
              >
                <p
                  className={`text-[13px] font-semibold uppercase tracking-[0.08em] ${
                    level.accent === "blue" ? "text-brand-blue" : "text-brand-maroon"
                  }`}
                >
                  {level.label}
                </p>
                <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-text-primary">
                  {level.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          level.accent === "blue" ? "text-brand-blue" : "text-brand-maroon"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="mt-5 text-[15px] text-text-secondary">{uniformGuide.note}</p>

          {actionHref && actionLabel && (
            <div className="mt-6">
              <Link
                href={actionHref}
                className="inline-flex items-center gap-2 border border-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon transition-colors duration-150 hover:bg-brand-maroon hover:text-text-inverse"
              >
                {actionLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
