"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Database } from "lucide-react";
import { seedCmsAction } from "@/app/admin/actions/seed";
import { StatusBanner } from "@/components/admin/AdminFormPrimitives";

export function SeedDatabaseButton({ isSeeded }: { isSeeded: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const handleSeed = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await seedCmsAction();
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Seed failed." });
      } else {
        const counts = res.result?.seededCounts ?? {};
        setFeedback({
          kind: "success",
          message: `Seed completed (News: ${counts.news_articles ?? 0}, Events: ${
            counts.campus_events ?? 0
          }, Staff: ${counts.staff_members ?? 0}, Sections: ${counts.site_sections ?? 0}).`,
        });
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 border border-border-hairline bg-surface-white p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
            Database Bootstrap
          </p>
          <h2 className="mt-1 font-serif text-[20px] font-semibold text-text-primary">
            {isSeeded
              ? "Populate Any Missing Default Sections"
              : "Seed Default Campus Content"}
          </h2>
          <p className="mt-1 text-[14px] text-text-secondary">
            Safely inserts verified DCSA Parañaque announcements, events, tuition perks, academic
            strands, uniforms, and leadership into empty tables without overwriting existing records.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSeed}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-2 border border-brand-maroon bg-brand-maroon px-4 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors hover:bg-brand-maroon-dark disabled:opacity-60"
        >
          <Database className="h-4 w-4" aria-hidden="true" />
          {busy ? "Seeding..." : "Seed Default Content"}
        </button>
      </div>
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.message} />}
    </div>
  );
}
