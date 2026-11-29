import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CAMPUS_INFO, type UniformGuide, type UniformLevelGuide } from "@/data/campus";

interface UniformGuideSectionProps {
  id?: string;
  surface?: "white" | "stone";
  actionHref?: string;
  actionLabel?: string;
  uniformGuide?: UniformGuide;
}

function resolveLevelMedia(level: UniformLevelGuide, index: number) {
  const isShs = level.accent === "blue" || index === 0;
  return {
    image: level.image || (isShs ? "/images/uniform-shs.png" : "/images/uniform-college.png"),
    imageAlt:
      level.imageAlt ||
      `${level.label} official uniform at Datamex College of Saint Adeline – Parañaque`,
  };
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
      <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
              {uniformGuide.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-[32px] font-semibold leading-snug text-text-primary lg:text-[40px]">
              {uniformGuide.title}
            </h2>
            <p className="mt-3 text-[18px] leading-[1.72] text-text-secondary">
              {uniformGuide.description}
            </p>
          </div>

          {actionHref && actionLabel && (
            <Link
              href={actionHref}
              className="inline-flex shrink-0 items-center gap-2 self-start border border-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon transition-colors duration-150 hover:bg-brand-maroon hover:text-text-inverse md:self-auto"
            >
              {actionLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div
          className={`mt-10 grid gap-8 ${
            uniformGuide.levels.length > 1 ? "md:grid-cols-2" : "max-w-xl"
          }`}
        >
          {uniformGuide.levels.map((level, index) => {
            const media = resolveLevelMedia(level, index);
            return (
              <article key={level.label} className="flex flex-col">
                <div className="flex h-[280px] items-end justify-center px-2 sm:h-[320px] lg:h-[360px]">
                  <img
                    src={media.image}
                    alt={media.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full w-auto max-w-full object-contain object-bottom"
                  />
                </div>

                <div
                  className={`flex-1 border border-border-hairline p-6 ${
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
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-[15px] text-text-secondary">{uniformGuide.note}</p>
      </div>
    </section>
  );
}
