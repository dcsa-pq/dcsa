import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getPublicNews, getPublicNewsBySlug } from "@/lib/cms/queries";

export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await getPublicNews();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicNewsBySlug(slug);
  if (!article) {
    return { title: "Announcement Not Found" };
  }
  return {
    title: article.title,
    description: article.summary,
  };
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, allNews] = await Promise.all([
    getPublicNewsBySlug(slug),
    getPublicNews(),
  ]);

  if (!article) {
    notFound();
  }

  const related = allNews.filter((item) => item.slug !== article.slug).slice(0, 3);

  return (
    <div>
      <PageHeader
        eyebrow={`${article.category} • ${article.publishedLabel}`}
        title={article.title}
        description={article.summary}
        breadcrumbs={[
          { label: "News & Events", href: "/news-events" },
          { label: article.category },
        ]}
      />

      <article className="bg-surface-white py-14 lg:py-18">
        <div className="mx-auto max-w-4xl px-4 lg:px-8">
          <div
            className={`overflow-hidden border border-border-hairline ${
              article.imageContain ? "bg-[#F6F3EC]" : "bg-surface-stone"
            }`}
          >
            <img
              src={article.image}
              alt={article.imageAlt}
              className={`w-full ${
                article.imageContain ? "mx-auto max-h-[540px] object-contain p-3" : "aspect-[16/9] object-cover"
              }`}
            />
          </div>

          <div className="mt-8 space-y-5 text-[18px] leading-[1.75] text-text-primary">
            {article.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border-hairline pt-6">
            <Link
              href="/news-events"
              className="inline-flex items-center gap-2 border border-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon transition-colors duration-150 hover:bg-brand-maroon hover:text-text-inverse"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to News &amp; Events
            </Link>
            <div className="flex flex-wrap items-center gap-5">
              {article.sourceUrl && (
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-blue hover:underline"
                >
                  View Post on Facebook
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <Link
                href="/admissions"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:underline"
              >
                View Admission Requirements
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* More Updates */}
      <section className="border-t border-border-hairline bg-surface-stone py-14">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
            More from DCSA Parañaque
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/news-events/${item.slug}`}
                className="group border border-border-hairline bg-surface-white p-6 transition-colors duration-150 hover:border-brand-maroon"
              >
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                  {item.category}
                </p>
                <h3 className="mt-2 font-serif text-[19px] font-semibold leading-snug text-text-primary group-hover:text-brand-maroon">
                  {item.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
