import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { type z } from "zod";
import type { CampusLeadership } from "@/data/campus";
import {
  academicsConfigSchema,
  admissionsConfigSchema,
  campusEventSchema,
  campusLifeConfigSchema,
  campusProfileSchema,
  getDefaultAcademicsConfig,
  getDefaultAdmissionsConfig,
  getDefaultCampusEvents,
  getDefaultCampusLeadership,
  getDefaultCampusLifeConfig,
  getDefaultCampusProfile,
  getDefaultNewsArticles,
  newsArticleSchema,
  staffMemberSchema,
  type AcademicsConfigPayload,
  type AdmissionsConfigPayload,
  type CampusEventRecord,
  type CampusLifeConfigPayload,
  type CampusProfilePayload,
  type NewsArticleRecord,
  type PublicSiteSnapshot,
  type SiteSectionKey,
} from "./schemas";

const CACHE_REVALIDATE_SECONDS = 3600;

function createAnonPublicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !publishableKey) {
    return null;
  }

  try {
    return createClient(url, publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  } catch {
    return null;
  }
}

function withCmsCache<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
  keyParts: string[],
  tags: string[]
): (...args: Args) => Promise<Result> {
  const cachedFn = unstable_cache(fn, keyParts, {
    tags,
    revalidate: CACHE_REVALIDATE_SECONDS,
  });

  return async (...args: Args) => {
    try {
      return await cachedFn(...args);
    } catch (error) {
      if (error instanceof Error && error.message.includes("incrementalCache")) {
        return fn(...args);
      }
      throw error;
    }
  };
}

interface NewsRow {
  id?: unknown;
  slug?: unknown;
  title?: unknown;
  category?: unknown;
  status?: unknown;
  published_label?: unknown;
  sort_order?: unknown;
  summary?: unknown;
  image_url?: unknown;
  image_alt?: unknown;
  image_contain?: unknown;
  source_url?: unknown;
  paragraphs?: unknown;
  is_sample?: unknown;
}

interface EventRow {
  id?: unknown;
  slug_key?: unknown;
  month?: unknown;
  day?: unknown;
  title?: unknown;
  time_label?: unknown;
  location?: unknown;
  category?: unknown;
  status?: unknown;
  sort_order?: unknown;
  is_sample?: unknown;
}

interface StaffRow {
  id?: unknown;
  name?: unknown;
  role?: unknown;
  group_type?: unknown;
  sort_order?: unknown;
  is_active?: unknown;
}

function mapNewsRow(row: NewsRow) {
  return {
    dbId: typeof row.id === "number" ? row.id : undefined,
    slug: row.slug,
    title: row.title,
    category: row.category,
    status: row.status,
    publishedLabel: row.published_label,
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
    summary: row.summary,
    image: row.image_url,
    imageAlt: row.image_alt,
    imageContain: Boolean(row.image_contain),
    sourceUrl: typeof row.source_url === "string" && row.source_url ? row.source_url : undefined,
    isSample: Boolean(row.is_sample),
    paragraphs: Array.isArray(row.paragraphs) ? row.paragraphs : [],
  };
}

function mapEventRow(row: EventRow) {
  return {
    id: row.slug_key,
    dbId: typeof row.id === "number" ? row.id : undefined,
    month: row.month,
    day: row.day,
    title: row.title,
    time: row.time_label,
    location: row.location,
    category: row.category,
    status: row.status,
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
    isSample: Boolean(row.is_sample),
  };
}

function mapStaffRow(row: StaffRow) {
  return {
    dbId: typeof row.id === "number" ? row.id : undefined,
    name: row.name,
    role: row.role,
    groupType: row.group_type,
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
    isActive: row.is_active,
  };
}

async function hasSeededSiteSections(client: SupabaseClient): Promise<boolean> {
  try {
    const { data, error } = await client
      .from("site_sections")
      .select("section_key")
      .limit(1);
    return !error && Array.isArray(data) && data.length > 0;
  } catch {
    return false;
  }
}

async function resolvePublishedRows<
  TRaw extends { status?: unknown },
  TParsed extends { status: "published" | "draft" },
>(
  client: SupabaseClient,
  rows: TRaw[] | null,
  error: unknown,
  mapRow: (row: TRaw) => unknown,
  schema: z.ZodType<TParsed>,
  getDefaults: () => TParsed[]
): Promise<TParsed[]> {
  if (error || !Array.isArray(rows)) {
    return getDefaults();
  }

  if (rows.length === 0) {
    return (await hasSeededSiteSections(client)) ? [] : getDefaults();
  }

  const publishedCandidates = rows.filter((row) => row.status === "published");
  if (publishedCandidates.length === 0) {
    return [];
  }

  const parsedRows: TParsed[] = [];
  for (const row of publishedCandidates) {
    const parsed = schema.safeParse(mapRow(row));
    if (parsed.success && parsed.data.status === "published") {
      parsedRows.push(parsed.data);
    }
  }

  return parsedRows.length > 0 ? parsedRows : getDefaults();
}

async function fetchPublicNewsUncached(): Promise<NewsArticleRecord[]> {
  const client = createAnonPublicClient();
  if (!client) {
    return getDefaultNewsArticles();
  }

  try {
    const { data, error } = await client
      .from("news_articles")
      .select(
        "id, slug, title, category, status, published_label, sort_order, summary, image_url, image_alt, image_contain, source_url, paragraphs, is_sample"
      )
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    return resolvePublishedRows(
      client,
      data as NewsRow[] | null,
      error,
      mapNewsRow,
      newsArticleSchema,
      getDefaultNewsArticles
    );
  } catch {
    return getDefaultNewsArticles();
  }
}

async function fetchPublicEventsUncached(): Promise<CampusEventRecord[]> {
  const client = createAnonPublicClient();
  if (!client) {
    return getDefaultCampusEvents();
  }

  try {
    const { data, error } = await client
      .from("campus_events")
      .select(
        "id, slug_key, month, day, title, time_label, location, category, status, sort_order, is_sample"
      )
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    return resolvePublishedRows(
      client,
      data as EventRow[] | null,
      error,
      mapEventRow,
      campusEventSchema,
      getDefaultCampusEvents
    );
  } catch {
    return getDefaultCampusEvents();
  }
}

async function fetchPublicLeadershipUncached(): Promise<CampusLeadership> {
  const client = createAnonPublicClient();
  if (!client) {
    return getDefaultCampusLeadership();
  }

  try {
    const { data, error } = await client
      .from("staff_members")
      .select("id, name, role, group_type, sort_order, is_active")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    if (error || !Array.isArray(data)) {
      return getDefaultCampusLeadership();
    }

    if (data.length === 0) {
      return (await hasSeededSiteSections(client))
        ? { administration: [], coordinators: [], faculty: [] }
        : getDefaultCampusLeadership();
    }

    const activeCandidates = (data as StaffRow[]).filter((row) => row.is_active === true);
    if (activeCandidates.length === 0) {
      return { administration: [], coordinators: [], faculty: [] };
    }

    const leadership: CampusLeadership = {
      administration: [],
      coordinators: [],
      faculty: [],
    };
    let validCount = 0;

    for (const row of activeCandidates) {
      const parsed = staffMemberSchema.safeParse(mapStaffRow(row));
      if (parsed.success && parsed.data.isActive) {
        validCount += 1;
        leadership[parsed.data.groupType].push({
          name: parsed.data.name,
          role: parsed.data.role,
        });
      }
    }

    return validCount > 0 ? leadership : getDefaultCampusLeadership();
  } catch {
    return getDefaultCampusLeadership();
  }
}

async function fetchSiteSectionUncached<T>(
  sectionKey: SiteSectionKey,
  schema: z.ZodType<T>,
  getDefault: () => T
): Promise<T> {
  const client = createAnonPublicClient();
  if (!client) {
    return getDefault();
  }

  try {
    const { data, error } = await client
      .from("site_sections")
      .select("data")
      .eq("section_key", sectionKey)
      .maybeSingle();

    if (error || !data || data.data == null) {
      return getDefault();
    }

    const parsed = schema.safeParse(data.data);
    return parsed.success ? parsed.data : getDefault();
  } catch {
    return getDefault();
  }
}

export const getPublicNews = withCmsCache(
  fetchPublicNewsUncached,
  ["cms:news"],
  ["cms:news", "cms:all"]
);

export async function getPublicNewsBySlug(
  slug: string
): Promise<NewsArticleRecord | null> {
  const articles = await getPublicNews();
  return articles.find((article) => article.slug === slug) ?? null;
}

export const getPublicEvents = withCmsCache(
  fetchPublicEventsUncached,
  ["cms:events"],
  ["cms:events", "cms:all"]
);

export const getPublicLeadership = withCmsCache(
  fetchPublicLeadershipUncached,
  ["cms:staff"],
  ["cms:staff", "cms:all"]
);

export const getCampusProfile = withCmsCache(
  (): Promise<CampusProfilePayload> =>
    fetchSiteSectionUncached("campus_profile", campusProfileSchema, getDefaultCampusProfile),
  ["cms:campus_profile"],
  ["cms:campus_profile", "cms:all"]
);

export const getAdmissionsConfig = withCmsCache(
  (): Promise<AdmissionsConfigPayload> =>
    fetchSiteSectionUncached(
      "admissions_config",
      admissionsConfigSchema,
      getDefaultAdmissionsConfig
    ),
  ["cms:admissions_config"],
  ["cms:admissions_config", "cms:all"]
);

export const getAcademicsConfig = withCmsCache(
  (): Promise<AcademicsConfigPayload> =>
    fetchSiteSectionUncached(
      "academics_config",
      academicsConfigSchema,
      getDefaultAcademicsConfig
    ),
  ["cms:academics_config"],
  ["cms:academics_config", "cms:all"]
);

export const getCampusLifeConfig = withCmsCache(
  (): Promise<CampusLifeConfigPayload> =>
    fetchSiteSectionUncached(
      "campus_life_config",
      campusLifeConfigSchema,
      getDefaultCampusLifeConfig
    ),
  ["cms:campus_life_config"],
  ["cms:campus_life_config", "cms:all"]
);

export const getPublicSiteSnapshot = withCmsCache(
  async (): Promise<PublicSiteSnapshot> => {
    const [
      campusProfile,
      admissionsConfig,
      academicsConfig,
      campusLifeConfig,
      news,
      events,
      leadership,
    ] = await Promise.all([
      fetchSiteSectionUncached(
        "campus_profile",
        campusProfileSchema,
        getDefaultCampusProfile
      ),
      fetchSiteSectionUncached(
        "admissions_config",
        admissionsConfigSchema,
        getDefaultAdmissionsConfig
      ),
      fetchSiteSectionUncached(
        "academics_config",
        academicsConfigSchema,
        getDefaultAcademicsConfig
      ),
      fetchSiteSectionUncached(
        "campus_life_config",
        campusLifeConfigSchema,
        getDefaultCampusLifeConfig
      ),
      fetchPublicNewsUncached(),
      fetchPublicEventsUncached(),
      fetchPublicLeadershipUncached(),
    ]);

    return {
      campusProfile,
      admissionsConfig,
      academicsConfig,
      campusLifeConfig,
      news,
      events,
      leadership,
    };
  },
  ["cms:all"],
  [
    "cms:all",
    "cms:news",
    "cms:events",
    "cms:staff",
    "cms:campus_profile",
    "cms:admissions_config",
    "cms:academics_config",
    "cms:campus_life_config",
  ]
);
