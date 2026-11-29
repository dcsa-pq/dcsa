import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ACADEMIC_PATHWAYS,
  BASIC_ED_LEVELS,
  BSIT_PROGRAM,
  SHS_STRANDS,
  SHS_TRACKS,
  SOON_TO_OFFER_COLLEGE,
} from "@/data/academics";
import {
  ADMISSION_PERKS_2026,
  ADMISSIONS_FAQS,
  ENROLLMENT_STEPS,
  REQUIREMENT_GROUPS,
} from "@/data/admissions";
import { CAMPUS_INFO, CAMPUS_LEADERSHIP } from "@/data/campus";
import { CAMPUS_EVENTS } from "@/data/events";
import { NEWS_ARTICLES } from "@/data/news";

const { createClientMock, unstableCacheMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  unstableCacheMock: vi.fn(
    <T extends (...args: never[]) => unknown>(
      ...args: [
        fn: T,
        keyParts?: string[],
        options?: { tags?: string[]; revalidate?: number | false },
      ]
    ) => args[0]
  ),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: createClientMock,
}));

vi.mock("next/cache", () => ({
  unstable_cache: unstableCacheMock,
}));

import {
  academicsConfigSchema,
  admissionsConfigSchema,
  campusEventSchema,
  campusLifeConfigSchema,
  campusProfileSchema,
  getDefaultAcademicsConfig,
  getDefaultAdmissionsConfig,
  getDefaultCampusLifeConfig,
  getDefaultCampusProfile,
  newsArticleSchema,
  normalizeSlug,
  staffMemberSchema,
} from "@/lib/cms/schemas";
import {
  getAcademicsConfig,
  getAdmissionsConfig,
  getCampusLifeConfig,
  getCampusProfile,
  getPublicEvents,
  getPublicLeadership,
  getPublicNews,
  getPublicNewsBySlug,
  getPublicSiteSnapshot,
} from "@/lib/cms/queries";
import { buildSearchIndex, filterSearchEntries } from "@/lib/search";

const ORIGINAL_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ORIGINAL_SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

function createMockSupabase(handlers: {
  news?: { data: unknown; error?: unknown } | (() => never);
  events?: { data: unknown; error?: unknown };
  staff?: { data: unknown; error?: unknown };
  sections?: Record<string, { data: unknown; error?: unknown }>;
}) {
  return {
    from: (table: string) => {
      if (table === "news_articles") {
        const result =
          typeof handlers.news === "function"
            ? handlers.news()
            : (handlers.news ?? { data: [], error: null });
        const builder = {
          select: () => builder,
          eq: () => builder,
          order: () => builder,
          then: (resolve: (val: unknown) => void) => resolve(result),
        };
        return builder;
      }
      if (table === "campus_events") {
        const result = handlers.events ?? { data: [], error: null };
        const builder = {
          select: () => builder,
          eq: () => builder,
          order: () => builder,
          then: (resolve: (val: unknown) => void) => resolve(result),
        };
        return builder;
      }
      if (table === "staff_members") {
        const result = handlers.staff ?? { data: [], error: null };
        const builder = {
          select: () => builder,
          eq: () => builder,
          order: () => builder,
          then: (resolve: (val: unknown) => void) => resolve(result),
        };
        return builder;
      }
      if (table === "site_sections") {
        let requestedKey = "";
        const builder = {
          select: () => builder,
          eq: (_col: string, val: string) => {
            requestedKey = val;
            return builder;
          },
          limit: () => builder,
          maybeSingle: async () =>
            handlers.sections?.[requestedKey] ?? { data: null, error: null },
          then: (resolve: (val: unknown) => void) => {
            const rows = Object.entries(handlers.sections ?? {})
              .filter(([, entry]) => entry.data != null && !entry.error)
              .map(([section_key]) => ({ section_key }));
            resolve({ data: rows, error: null });
          },
        };
        return builder;
      }
      throw new Error(`Unexpected table: ${table}`);
    },
  };
}

describe("CMS Zod schemas & slug normalization", () => {
  it("normalizes titles and punctuation into URL-safe slugs", () => {
    expect(normalizeSlug("No Classes & Office Work! ")).toBe("no-classes-office-work");
    expect(normalizeSlug("Parañaque Campus — Est. 2010")).toBe("paranaque-campus-est-2010");
    expect(normalizeSlug("  ---Hello   World---  ")).toBe("hello-world");
  });

  it("validates newsArticleSchema and rejects bad categories, empty paragraphs, and unsafe image paths", () => {
    const validBase = {
      slug: "bonifacio-day-advisory-november-30-2026",
      title: "Bonifacio Day Advisory",
      category: "Campus Notices" as const,
      status: "published" as const,
      publishedLabel: "November 27, 2026",
      sortOrder: 0,
      summary: "Classes suspended on November 30.",
      image: "/images/news-bonifacio.jpg",
      imageAlt: "Bonifacio Day advisory flyer",
      imageContain: true,
      sourceUrl: "https://www.facebook.com/CollegeofStAdelineParanaque",
      isSample: false,
      paragraphs: ["Regular classes resume Tuesday, December 1, 2026."],
    };

    expect(newsArticleSchema.safeParse(validBase).success).toBe(true);
    expect(
      newsArticleSchema.safeParse({
        ...validBase,
        image: "https://rijvkrjvhfyihnskaeou.supabase.co/storage/v1/object/public/campus-media/cms/123.jpg",
      }).success
    ).toBe(true);

    // Invalid category
    expect(
      newsArticleSchema.safeParse({ ...validBase, category: "Athletics" }).success
    ).toBe(false);

    // Empty paragraphs array or blank paragraph item
    expect(newsArticleSchema.safeParse({ ...validBase, paragraphs: [] }).success).toBe(false);
    expect(newsArticleSchema.safeParse({ ...validBase, paragraphs: ["   "] }).success).toBe(false);

    // Relative paths outside /images/ and non-https URLs rejected
    expect(
      newsArticleSchema.safeParse({ ...validBase, image: "/uploads/photo.jpg" }).success
    ).toBe(false);
    expect(
      newsArticleSchema.safeParse({ ...validBase, image: "images/photo.jpg" }).success
    ).toBe(false);
    expect(
      newsArticleSchema.safeParse({ ...validBase, image: "/images/../secret.jpg" }).success
    ).toBe(false);
    expect(
      newsArticleSchema.safeParse({ ...validBase, image: "http://example.com/photo.jpg" }).success
    ).toBe(false);

    // Malformed slug rejected
    expect(
      newsArticleSchema.safeParse({ ...validBase, slug: "Invalid Slug!" }).success
    ).toBe(false);

    // Optional sourceUrl accepts https:// or empty/undefined, rejects http://
    expect(
      newsArticleSchema.safeParse({ ...validBase, sourceUrl: "" }).success
    ).toBe(true);
    expect(
      newsArticleSchema.safeParse({ ...validBase, sourceUrl: "http://facebook.com/post" })
        .success
    ).toBe(false);
  });

  it("validates all 4 default section payloads, events, and staff against their schemas", () => {
    const profile = getDefaultCampusProfile();
    const admissions = getDefaultAdmissionsConfig();
    const academics = getDefaultAcademicsConfig();
    const campusLife = getDefaultCampusLifeConfig();

    expect(campusProfileSchema.safeParse(profile).success).toBe(true);
    expect(admissionsConfigSchema.safeParse(admissions).success).toBe(true);
    expect(academicsConfigSchema.safeParse(academics).success).toBe(true);
    expect(campusLifeConfigSchema.safeParse(campusLife).success).toBe(true);
    // Legacy uniformGuide payloads without per-level images still validate cleanly
    expect(
      campusLifeConfigSchema.safeParse({
        ...campusLife,
        uniformGuide: {
          ...campusLife.uniformGuide,
          levels: campusLife.uniformGuide.levels.map(({ label, accent, items }) => ({
            label,
            accent,
            items,
          })),
        },
      }).success
    ).toBe(true);

    // CampusProfilePayload parity checks
    expect(profile.heroImageUrl).toBe("/images/hero-campus.jpg");
    expect(profile.heroTitle).toContain("Every Student Matters");
    expect(profile.storyParagraphs).toEqual(CAMPUS_INFO.storyParagraphs);
    expect("distinctlyItems" in profile).toBe(false);
    expect("distinctlyIntro" in profile).toBe(false);

    // Nullable optional phone/email supported, invalid email rejected
    expect(
      campusProfileSchema.safeParse({ ...profile, phone: null, email: null }).success
    ).toBe(true);
    expect(
      campusProfileSchema.safeParse({ ...profile, email: "not-an-email" }).success
    ).toBe(false);

    // Invalid SHS aligned code rejected
    expect(
      academicsConfigSchema.safeParse({
        ...academics,
        shsStrands: [
          {
            ...academics.shsStrands[0],
            alignedCodes: ["STEM"],
          },
        ],
      }).success
    ).toBe(false);

    // Events & staff schemas validate static items
    for (const evt of CAMPUS_EVENTS) {
      expect(campusEventSchema.safeParse({ ...evt, status: "published", sortOrder: 0 }).success).toBe(
        true
      );
    }
    expect(
      staffMemberSchema.safeParse({
        name: CAMPUS_LEADERSHIP.administration[0].name,
        role: CAMPUS_LEADERSHIP.administration[0].role,
        groupType: "administration",
        sortOrder: 0,
        isActive: true,
      }).success
    ).toBe(true);
  });
});

describe("CMS public fallback queries & draft exclusion", () => {
  const registeredTags = unstableCacheMock.mock.calls.flatMap(
    (call) => (call[2] as { tags?: string[] } | undefined)?.tags ?? []
  );

  beforeEach(() => {
    vi.clearAllMocks();
    createClientMock.mockReset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  });

  it("registers all required Next.js cache tags on public query wrappers", () => {
    expect(new Set(registeredTags)).toEqual(
      new Set([
        "cms:news",
        "cms:events",
        "cms:staff",
        "cms:campus_profile",
        "cms:admissions_config",
        "cms:academics_config",
        "cms:campus_life_config",
        "cms:all",
      ])
    );
  });

  afterEach(() => {
    if (ORIGINAL_SUPABASE_URL === undefined) {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    } else {
      process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL_SUPABASE_URL;
    }
    if (ORIGINAL_SUPABASE_KEY === undefined) {
      delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    } else {
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = ORIGINAL_SUPABASE_KEY;
    }
  });

  it("returns full verified src/data/*.ts snapshot when Supabase env vars are unset", async () => {
    const snapshot = await getPublicSiteSnapshot();

    expect(createClientMock).not.toHaveBeenCalled();
    expect(snapshot.campusLifeConfig.campusLifeStrip).toHaveLength(5);
    expect(snapshot.campusLifeConfig.campusLifeStrip).toEqual(CAMPUS_INFO.campusLifeStrip);
    expect(snapshot.campusLifeConfig.facilities).toEqual(CAMPUS_INFO.facilities);
    expect(snapshot.campusLifeConfig.uniformGuide).toEqual(CAMPUS_INFO.uniformGuide);

    expect(snapshot.admissionsConfig.perks2026).toEqual(ADMISSION_PERKS_2026);
    expect(snapshot.admissionsConfig.enrollmentSteps).toEqual(ENROLLMENT_STEPS);
    expect(snapshot.admissionsConfig.requirementGroups).toEqual(REQUIREMENT_GROUPS);
    expect(snapshot.admissionsConfig.faqs).toEqual(ADMISSIONS_FAQS);

    expect(snapshot.academicsConfig.pathways).toEqual(ACADEMIC_PATHWAYS);
    expect(snapshot.academicsConfig.basicEdLevels).toEqual(BASIC_ED_LEVELS);
    expect(snapshot.academicsConfig.shsTracks).toEqual([...SHS_TRACKS]);
    expect(snapshot.academicsConfig.shsStrands).toEqual(SHS_STRANDS);
    expect(snapshot.academicsConfig.bsitProgram).toEqual(BSIT_PROGRAM);
    expect(snapshot.academicsConfig.soonToOfferCollege).toEqual(SOON_TO_OFFER_COLLEGE);

    expect(snapshot.leadership).toEqual(CAMPUS_LEADERSHIP);
    expect(snapshot.news.map((n) => n.slug)).toEqual(NEWS_ARTICLES.map((n) => n.slug));
    expect(snapshot.events.map((e) => e.id)).toEqual(CAMPUS_EVENTS.map((e) => e.id));

    const firstArticle = await getPublicNewsBySlug(NEWS_ARTICLES[0].slug);
    expect(firstArticle?.title).toBe(NEWS_ARTICLES[0].title);
    expect(await getPublicNewsBySlug("does-not-exist")).toBeNull();
  });

  it("excludes draft news/events and inactive staff returned from mocked Supabase", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

    createClientMock.mockReturnValue(
      createMockSupabase({
        news: {
          data: [
            {
              id: 101,
              slug: "published-campus-story",
              title: "Published Campus Story",
              category: "BSIT",
              status: "published",
              published_label: "November 28, 2026",
              sort_order: 1,
              summary: "Published summary.",
              image_url: "/images/bsit-lab.jpg",
              image_alt: "BSIT lab",
              image_contain: false,
              source_url: null,
              paragraphs: ["Published body paragraph."],
              is_sample: false,
            },
            {
              id: 102,
              slug: "secret-draft-story",
              title: "Secret Draft Story",
              category: "Campus Notices",
              status: "draft",
              published_label: "November 29, 2026",
              sort_order: 2,
              summary: "Should never appear publicly.",
              image_url: "/images/news-bonifacio.jpg",
              image_alt: "Draft flyer",
              image_contain: true,
              source_url: null,
              paragraphs: ["Draft body paragraph."],
              is_sample: false,
            },
          ],
          error: null,
        },
        events: {
          data: [
            {
              id: 1,
              slug_key: "evt-published",
              month: "Dec",
              day: "10",
              title: "Published Winter Assembly",
              time_label: "9:00 AM",
              location: "Main Hall",
              category: "All Levels",
              status: "published",
              sort_order: 1,
              is_sample: false,
            },
            {
              id: 2,
              slug_key: "evt-draft",
              month: "Dec",
              day: "15",
              title: "Secret Draft Event",
              time_label: "2:00 PM",
              location: "Room 201",
              category: "Senior High",
              status: "draft",
              sort_order: 2,
              is_sample: false,
            },
          ],
          error: null,
        },
        staff: {
          data: [
            {
              id: 1,
              name: "Active School Head",
              role: "School Head",
              group_type: "administration",
              sort_order: 1,
              is_active: true,
            },
            {
              id: 2,
              name: "Archived Former Staff",
              role: "Former Faculty",
              group_type: "faculty",
              sort_order: 2,
              is_active: false,
            },
          ],
          error: null,
        },
      })
    );

    const news = await getPublicNews();
    expect(news).toHaveLength(1);
    expect(news[0].slug).toBe("published-campus-story");
    expect(await getPublicNewsBySlug("secret-draft-story")).toBeNull();

    const events = await getPublicEvents();
    expect(events).toHaveLength(1);
    expect(events[0].id).toBe("evt-published");

    const leadership = await getPublicLeadership();
    expect(leadership.administration).toEqual([
      { name: "Active School Head", role: "School Head" },
    ]);
    expect(leadership.faculty).toEqual([]);
  });

  it("fails closed on null/missing status or is_active and preserves empty lists on a seeded site", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

    createClientMock.mockReturnValue(
      createMockSupabase({
        news: {
          data: [
            {
              id: 201,
              slug: "missing-status-story",
              title: "Missing Status Story",
              category: "BSIT",
              status: null,
              published_label: "November 28, 2026",
              sort_order: 1,
              summary: "Must not coerce to published.",
              image_url: "/images/bsit-lab.jpg",
              image_alt: "BSIT lab",
              image_contain: false,
              source_url: null,
              paragraphs: ["Paragraph."],
              is_sample: false,
            },
          ],
          error: null,
        },
        events: {
          data: [
            {
              id: 202,
              slug_key: "evt-missing-status",
              month: "Dec",
              day: "10",
              title: "Missing Status Event",
              time_label: "9:00 AM",
              location: "Main Hall",
              category: "All Levels",
              sort_order: 1,
              is_sample: false,
            },
          ],
          error: null,
        },
        staff: {
          data: [
            {
              id: 203,
              name: "Null Active Staff",
              role: "Coordinator",
              group_type: "coordinators",
              sort_order: 1,
              is_active: null,
            },
          ],
          error: null,
        },
      })
    );

    await expect(getPublicNews()).resolves.toEqual([]);
    await expect(getPublicEvents()).resolves.toEqual([]);
    await expect(getPublicLeadership()).resolves.toEqual({
      administration: [],
      coordinators: [],
      faculty: [],
    });

    createClientMock.mockReturnValue(
      createMockSupabase({
        news: { data: [], error: null },
        events: { data: [], error: null },
        staff: { data: [], error: null },
        sections: {
          campus_profile: { data: { data: getDefaultCampusProfile() }, error: null },
        },
      })
    );

    await expect(getPublicNews()).resolves.toEqual([]);
    await expect(getPublicEvents()).resolves.toEqual([]);
    await expect(getPublicLeadership()).resolves.toEqual({
      administration: [],
      coordinators: [],
      faculty: [],
    });
  });

  it("falls back safely to typed defaults on malformed site_sections JSONB or network errors", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

    createClientMock.mockReturnValue(
      createMockSupabase({
        news: () => {
          throw new Error("Simulated offline socket error");
        },
        events: { data: null, error: { message: "503 Service Unavailable" } },
        staff: { data: null, error: { message: "timeout" } },
        sections: {
          campus_profile: {
            data: { data: { name: "", heroImageUrl: "/bad/outside-images.jpg" } },
            error: null,
          },
          admissions_config: {
            data: { data: "not-even-an-object" },
            error: null,
          },
          academics_config: {
            data: { data: { pathways: [] } },
            error: null,
          },
          campus_life_config: {
            data: { data: { campusLifeStrip: [{ id: "broken" }] } },
            error: null,
          },
        },
      })
    );

    await expect(getCampusProfile()).resolves.toEqual(getDefaultCampusProfile());
    await expect(getAdmissionsConfig()).resolves.toEqual(getDefaultAdmissionsConfig());
    await expect(getAcademicsConfig()).resolves.toEqual(getDefaultAcademicsConfig());
    await expect(getCampusLifeConfig()).resolves.toEqual(getDefaultCampusLifeConfig());
    await expect(getPublicNews()).resolves.toHaveLength(NEWS_ARTICLES.length);
    await expect(getPublicEvents()).resolves.toHaveLength(CAMPUS_EVENTS.length);
    await expect(getPublicLeadership()).resolves.toEqual(CAMPUS_LEADERSHIP);
  });

  it("falls back safely to static defaults when NEXT_PUBLIC_SUPABASE_URL is malformed", async () => {
    const actualSupabase = await vi.importActual<typeof import("@supabase/supabase-js")>(
      "@supabase/supabase-js"
    );
    createClientMock.mockImplementation(actualSupabase.createClient);
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

    for (const badUrl of ["localhost:54321", "not-a-url"]) {
      process.env.NEXT_PUBLIC_SUPABASE_URL = badUrl;
      await expect(getPublicNews()).resolves.toHaveLength(NEWS_ARTICLES.length);
      await expect(getPublicEvents()).resolves.toHaveLength(CAMPUS_EVENTS.length);
      await expect(getPublicLeadership()).resolves.toEqual(CAMPUS_LEADERSHIP);
      await expect(getCampusProfile()).resolves.toEqual(getDefaultCampusProfile());
      await expect(getPublicSiteSnapshot()).resolves.toMatchObject({
        campusProfile: getDefaultCampusProfile(),
        leadership: CAMPUS_LEADERSHIP,
      });
    }
  });
});

describe("Dynamic buildSearchIndex and filterSearchEntries", () => {
  it("excludes draft news and draft events while reflecting live published updates", () => {
    const snapshot = {
      campusProfile: {
        ...getDefaultCampusProfile(),
        phone: "0999-111-2222",
      },
      admissionsConfig: getDefaultAdmissionsConfig(),
      academicsConfig: getDefaultAcademicsConfig(),
      campusLifeConfig: getDefaultCampusLifeConfig(),
      news: [
        {
          slug: "live-robotics-fair",
          title: "Live Robotics Fair 2026",
          category: "BSIT" as const,
          status: "published" as const,
          publishedLabel: "November 28, 2026",
          sortOrder: 1,
          summary: "BSIT students showcase robotics builds.",
          image: "/images/bsit-lab.jpg",
          imageAlt: "Robotics showcase",
          isSample: false,
          paragraphs: ["Robotics fair details."],
        },
        {
          slug: "hidden-draft-notice",
          title: "Unpublished Draft Tuition Notice",
          category: "Campus Notices" as const,
          status: "draft" as const,
          publishedLabel: "November 29, 2026",
          sortOrder: 2,
          summary: "Draft notice not yet public.",
          image: "/images/news-bonifacio.jpg",
          imageAlt: "Draft flyer",
          isSample: false,
          paragraphs: ["Internal draft only."],
        },
      ],
      events: [
        {
          id: "evt-live-hack",
          month: "Dec",
          day: "05",
          title: "BSIT Coding Marathon",
          time: "9:00 AM",
          location: "Computer Lab",
          category: "College (BSIT)",
          status: "published" as const,
          sortOrder: 1,
          isSample: false,
        },
        {
          id: "evt-secret-draft",
          month: "Dec",
          day: "20",
          title: "Secret Draft Gala",
          time: "5:00 PM",
          location: "Main Hall",
          category: "All Levels",
          status: "draft" as const,
          sortOrder: 2,
          isSample: false,
        },
      ],
      leadership: CAMPUS_LEADERSHIP,
    };

    const { quickLinks, entries } = buildSearchIndex(snapshot);
    expect(quickLinks.length).toBeGreaterThanOrEqual(5);

    expect(filterSearchEntries("Robotics Fair", entries)).toHaveLength(1);
    expect(filterSearchEntries("Unpublished Draft Tuition", entries)).toEqual([]);
    expect(filterSearchEntries("Coding Marathon", entries)).toHaveLength(1);
    expect(filterSearchEntries("Secret Draft Gala", entries)).toEqual([]);
    expect(filterSearchEntries("0999-111-2222", entries).some((r) => r.href === "/about#visit")).toBe(
      true
    );
    expect(filterSearchEntries("   ", entries)).toEqual([]);
  });
});
