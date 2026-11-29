"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { NewsArticle, NewsCategory } from "@/data/news";

interface NewsFilterGridProps {
  articles: NewsArticle[];
  categories: Array<"All" | NewsCategory>;
}

export function NewsFilterGrid({ articles, categories }: NewsFilterGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | NewsCategory>("All");

  const visibleArticles =
    selectedCategory === "All"
      ? articles
      : articles.filter((article) => article.category === selectedCategory);

  return (
    <div>
      <div
        role="group"
        aria-label="Filter campus news by category"
        className="flex flex-wrap gap-2.5 border-b border-border-hairline pb-6"
      >
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(category)}
              className={`border px-4 py-2.5 text-[14px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 ${
                active
                  ? "border-brand-maroon bg-brand-maroon text-text-inverse"
                  : "border-border-hairline bg-surface-white text-text-secondary hover:border-brand-maroon hover:text-brand-maroon"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {visibleArticles.length === 0 ? (
        <div className="mt-8 border border-border-hairline bg-surface-stone p-8 text-center">
          <p className="font-serif text-[20px] font-semibold text-text-primary">
            No articles posted under {selectedCategory} yet.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className="mt-4 border border-brand-maroon px-5 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:bg-brand-maroon hover:text-text-inverse"
          >
            Show All News
          </button>
        </div>
      ) : (
        <div key={selectedCategory} className="dcsa-panel-enter mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleArticles.map((article, idx) => (
            <article key={article.slug} className="group flex flex-col bg-brand-blue">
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
                    loading={idx >= 4 ? "lazy" : undefined}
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
                    <h3 className="mt-2 font-serif text-[20px] font-semibold leading-snug text-text-inverse group-hover:underline">
                      {article.title}
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-text-inverse-muted">
                      {article.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-text-inverse">
                    Read Article
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
