import type { Metadata } from "next";
import { Calendar, Clock, ExternalLink } from "lucide-react";
import { NewsFilterGrid } from "@/components/NewsFilterGrid";
import { PageHeader } from "@/components/PageHeader";
import { NEWS_CATEGORIES } from "@/data/news";
import {
  getCampusProfile,
  getPublicEvents,
  getPublicNews,
} from "@/lib/cms/queries";

export const metadata: Metadata = {
  title: "News & Events",
  description:
    "Latest announcements, BSIT and Senior High highlights, and upcoming school calendar events at Datamex College of Saint Adeline – Parañaque.",
};

export default async function NewsEventsPage() {
  const [articles, events, campusInfo] = await Promise.all([
    getPublicNews(),
    getPublicEvents(),
    getCampusProfile(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Updates & Calendar"
        title="Campus News & School Calendar"
        description="Announcements across Basic Education, Senior High School, and 4-Year BSIT, alongside key Parañaque campus dates."
        breadcrumbs={[{ label: "News & Events" }]}
      />

      {/* Filterable News Grid */}
      <section className="bg-surface-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <h2 className="mb-6 text-[22px] font-semibold uppercase tracking-[0.08em] text-text-secondary lg:text-[26px]">
            Campus News &amp; Advisories
          </h2>
          <NewsFilterGrid articles={articles} categories={NEWS_CATEGORIES} />
        </div>
      </section>

      {/* Upcoming Events Calendar */}
      <section
        id="events"
        className="border-t border-border-hairline bg-surface-stone py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border-hairline pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                Parañaque Campus Schedule
              </p>
              <h2 className="mt-1 text-[22px] font-semibold uppercase tracking-[0.08em] text-text-secondary lg:text-[26px]">
                Upcoming Events
              </h2>
            </div>
            <a
              href={campusInfo.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:underline"
            >
              Follow Live Advisories on Facebook
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((evt) => (
              <article
                key={evt.id}
                className="flex flex-col justify-between border border-border-hairline bg-surface-white p-6 text-center"
              >
                <div>
                  <div className="mx-auto w-24 border-b border-border-hairline pb-3">
                    <span className="block text-[13px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
                      {evt.month}
                    </span>
                    <span className="block font-serif text-[32px] font-semibold leading-none text-brand-maroon">
                      {evt.day}
                    </span>
                  </div>
                  <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.06em] text-brand-blue">
                    {evt.category}
                  </p>
                  <h3 className="mt-1 font-serif text-[19px] font-semibold leading-snug text-text-primary">
                    {evt.title}
                  </h3>
                </div>

                <div className="mt-5 space-y-1.5 border-t border-border-hairline pt-4 text-[13px] text-text-secondary">
                  <p className="inline-flex items-center justify-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-brand-maroon" aria-hidden="true" />
                    <span>{evt.time}</span>
                  </p>
                  <p className="flex items-center justify-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-brand-maroon" aria-hidden="true" />
                    <span>{evt.location}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
