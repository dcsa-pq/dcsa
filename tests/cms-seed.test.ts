import { describe, expect, it, vi, beforeEach } from "vitest";
import { ACADEMIC_PATHWAYS, BASIC_ED_LEVELS, BSIT_PROGRAM, SHS_STRANDS, SOON_TO_OFFER_COLLEGE } from "@/data/academics";
import { ADMISSION_PERKS_2026, ADMISSIONS_FAQS, ENROLLMENT_STEPS, REQUIREMENT_GROUPS } from "@/data/admissions";
import { CAMPUS_INFO, CAMPUS_LEADERSHIP } from "@/data/campus";
import { CAMPUS_EVENTS } from "@/data/events";
import { NEWS_ARTICLES } from "@/data/news";

const { updateTagMock, revalidatePathMock } = vi.hoisted(() => ({
  updateTagMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock("next/cache", () => ({
  updateTag: updateTagMock,
  revalidatePath: revalidatePathMock,
}));

import { revalidateCmsContent } from "@/lib/cms/revalidate";
import { seedCampusContent } from "@/lib/cms/seed";

type RowMap = Record<string, unknown>;

function createFakeSeedSupabaseClient(initialState?: {
  news_articles?: RowMap[];
  campus_events?: RowMap[];
  staff_members?: RowMap[];
  site_sections?: Array<{ section_key: string; data: unknown }>;
  failTable?: string;
}) {
  const store = {
    news_articles: [...(initialState?.news_articles ?? [])],
    campus_events: [...(initialState?.campus_events ?? [])],
    staff_members: [...(initialState?.staff_members ?? [])],
    site_sections: [...(initialState?.site_sections ?? [])],
  };

  return {
    store,
    from(table: keyof typeof store) {
      if (initialState?.failTable === table) {
        return {
          select: async () => ({ data: null, error: { message: `DB error on ${table}` } }),
          insert: async () => ({ data: null, error: { message: `DB error on ${table}` } }),
          upsert: async () => ({ data: null, error: { message: `DB error on ${table}` } }),
        };
      }
      return {
        select: async (cols?: string, opts?: { count?: string; head?: boolean }) => {
          if (opts?.head && opts?.count === "exact") {
            return { data: null, count: store[table].length, error: null };
          }
          return { data: store[table], error: null };
        },
        insert: async (rows: RowMap | RowMap[]) => {
          const list = Array.isArray(rows) ? rows : [rows];
          store[table].push(...(list as never[]));
          return { data: list, error: null };
        },
        upsert: async (rows: RowMap | RowMap[], opts?: { onConflict?: string; ignoreDuplicates?: boolean }) => {
          const list = Array.isArray(rows) ? rows : [rows];
          const conflictKey = opts?.onConflict ?? "section_key";
          for (const item of list) {
            const exists = store[table].some(
              (existing) => (existing as RowMap)[conflictKey] === item[conflictKey]
            );
            if (!exists) {
              store[table].push(item as never);
            } else if (!opts?.ignoreDuplicates) {
              const idx = store[table].findIndex(
                (existing) => (existing as RowMap)[conflictKey] === item[conflictKey]
              );
              store[table][idx] = item as never;
            }
          }
          return { data: list, error: null };
        },
      };
    },
  };
}

describe("revalidateCmsContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls updateTag for provided tags plus cms:all and revalidates layout and affected paths", () => {
    revalidateCmsContent(["cms:news", "cms:news"], ["/news-events"]);

    expect(updateTagMock).toHaveBeenCalledTimes(2);
    expect(updateTagMock).toHaveBeenCalledWith("cms:news");
    expect(updateTagMock).toHaveBeenCalledWith("cms:all");
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
    expect(revalidatePathMock).toHaveBeenCalledWith("/news-events");
  });
});

describe("seedCampusContent", () => {
  it("seeds all default news, events, leadership staff, and 4 site_sections when empty", async () => {
    const fakeClient = createFakeSeedSupabaseClient();

    const result = await seedCampusContent(fakeClient as never);

    expect(result.skippedExisting).toEqual([]);
    expect(result.seededCounts.news_articles).toBe(NEWS_ARTICLES.length);
    expect(result.seededCounts.campus_events).toBe(CAMPUS_EVENTS.length);
    const totalStaff =
      CAMPUS_LEADERSHIP.administration.length +
      CAMPUS_LEADERSHIP.coordinators.length +
      CAMPUS_LEADERSHIP.faculty.length;
    expect(result.seededCounts.staff_members).toBe(totalStaff);
    expect(result.seededCounts.site_sections).toBe(4);

    expect(fakeClient.store.news_articles).toHaveLength(NEWS_ARTICLES.length);
    expect(fakeClient.store.campus_events).toHaveLength(CAMPUS_EVENTS.length);
    expect(fakeClient.store.staff_members).toHaveLength(totalStaff);
    expect(fakeClient.store.site_sections).toHaveLength(4);

    const campusProfileRow = fakeClient.store.site_sections.find(
      (s) => s.section_key === "campus_profile"
    );
    expect((campusProfileRow?.data as { address: string }).address).toBe(CAMPUS_INFO.address);

    const admissionsRow = fakeClient.store.site_sections.find(
      (s) => s.section_key === "admissions_config"
    );
    expect((admissionsRow?.data as { perks2026: typeof ADMISSION_PERKS_2026 }).perks2026.headline).toBe(
      ADMISSION_PERKS_2026.headline
    );
    expect((admissionsRow?.data as { enrollmentSteps: typeof ENROLLMENT_STEPS }).enrollmentSteps).toHaveLength(
      ENROLLMENT_STEPS.length
    );
    expect((admissionsRow?.data as { requirementGroups: typeof REQUIREMENT_GROUPS }).requirementGroups).toHaveLength(
      REQUIREMENT_GROUPS.length
    );
    expect((admissionsRow?.data as { faqs: typeof ADMISSIONS_FAQS }).faqs).toHaveLength(ADMISSIONS_FAQS.length);

    const academicsRow = fakeClient.store.site_sections.find(
      (s) => s.section_key === "academics_config"
    );
    expect((academicsRow?.data as { pathways: typeof ACADEMIC_PATHWAYS }).pathways).toHaveLength(
      ACADEMIC_PATHWAYS.length
    );
    expect((academicsRow?.data as { basicEdLevels: typeof BASIC_ED_LEVELS }).basicEdLevels).toHaveLength(
      BASIC_ED_LEVELS.length
    );
    expect((academicsRow?.data as { shsStrands: typeof SHS_STRANDS }).shsStrands).toHaveLength(
      SHS_STRANDS.length
    );
    expect((academicsRow?.data as { bsitProgram: typeof BSIT_PROGRAM }).bsitProgram.code).toBe("BSIT");
    expect((academicsRow?.data as { soonToOfferCollege: typeof SOON_TO_OFFER_COLLEGE }).soonToOfferCollege).toEqual(
      SOON_TO_OFFER_COLLEGE
    );
  });

  it("is idempotent and skips customized collections or sections without overwriting", async () => {
    const fakeClient = createFakeSeedSupabaseClient({
      news_articles: [{ slug: "custom-admin-post", title: "Custom Notice" }],
      site_sections: [{ section_key: "campus_profile", data: { name: "Custom Campus Name" } }],
    });

    const result = await seedCampusContent(fakeClient as never);

    expect(result.skippedExisting).toContain("news_articles");
    expect(result.skippedExisting).toContain("site_sections:campus_profile");
    expect(result.seededCounts.news_articles).toBe(0);
    expect(result.seededCounts.site_sections).toBe(3);

    expect(fakeClient.store.news_articles).toHaveLength(1);
    expect(fakeClient.store.news_articles[0].slug).toBe("custom-admin-post");
    const keptProfile = fakeClient.store.site_sections.find(
      (s) => s.section_key === "campus_profile"
    );
    expect((keptProfile?.data as { name: string }).name).toBe("Custom Campus Name");
  });

  it("throws an explicit error if Supabase returns a database failure", async () => {
    const fakeClient = createFakeSeedSupabaseClient({ failTable: "campus_events" });
    await expect(seedCampusContent(fakeClient as never)).rejects.toThrow(/campus_events/i);
  });
});
