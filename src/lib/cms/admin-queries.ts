import { requireVerifiedAdmin } from "@/lib/cms/auth";
import {
  campusEventSchema,
  getDefaultAcademicsConfig,
  getDefaultAdmissionsConfig,
  getDefaultCampusLifeConfig,
  getDefaultCampusProfile,
  newsArticleSchema,
  siteSectionKeySchema,
  siteSectionSchemas,
  staffMemberSchema,
  type AcademicsConfigPayload,
  type AdmissionsConfigPayload,
  type CampusEventRecord,
  type CampusLifeConfigPayload,
  type CampusProfilePayload,
  type NewsArticleRecord,
  type SiteSectionKey,
  type StaffMemberRecord,
} from "@/lib/cms/schemas";
import {
  createAdminServiceClient,
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { z } from "zod";

export interface AdminSectionData {
  campusProfile: CampusProfilePayload;
  admissionsConfig: AdmissionsConfigPayload;
  academicsConfig: AcademicsConfigPayload;
  campusLifeConfig: CampusLifeConfigPayload;
  presentKeys: SiteSectionKey[];
}

export interface AdminUserRecord {
  userId: string;
  email: string;
  displayName: string | null;
  createdAt: string;
}

export interface AdminOverviewStats {
  isConfigured: boolean;
  newsPublishedCount: number;
  newsDraftCount: number;
  eventsPublishedCount: number;
  eventsDraftCount: number;
  staffActiveCount: number;
  staffInactiveCount: number;
  sectionsCount: number;
  adminUsersCount: number;
  isSeeded: boolean;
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

interface AdminUserRow {
  user_id?: unknown;
  email?: unknown;
  display_name?: unknown;
  created_at?: unknown;
}

function formatQueryError(context: string, error: unknown): Error {
  if (error instanceof Error) {
    return new Error(`${context}: ${error.message}`);
  }
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string" &&
    error.message.trim().length > 0
  ) {
    return new Error(`${context}: ${error.message}`);
  }
  return new Error(context);
}

async function getRequiredServerClient() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase server client is unavailable.");
  }
  return supabase;
}

function mapNewsRow(row: NewsRow) {
  return {
    dbId: typeof row.id === "number" ? row.id : undefined,
    slug: row.slug,
    title: row.title,
    category: row.category,
    status: row.status ?? "published",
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
    status: row.status ?? "published",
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
    isActive: typeof row.is_active === "boolean" ? row.is_active : true,
  };
}

function parseRows<TRaw, TParsed>(
  context: string,
  rows: TRaw[] | null,
  error: unknown,
  mapRow: (row: TRaw) => unknown,
  schema: z.ZodType<TParsed>
): TParsed[] {
  if (error) {
    throw formatQueryError(context, error);
  }
  if (!Array.isArray(rows)) {
    throw new Error(`${context}: unexpected non-array response.`);
  }

  const parsedRows: TParsed[] = [];
  for (const row of rows) {
    const parsed = schema.safeParse(mapRow(row));
    if (parsed.success) {
      parsedRows.push(parsed.data);
    }
  }
  return parsedRows;
}

async function fetchAllAdminNewsInternal(): Promise<NewsArticleRecord[]> {
  const supabase = await getRequiredServerClient();
  const { data, error } = await supabase
    .from("news_articles")
    .select(
      "id, slug, title, category, status, published_label, sort_order, summary, image_url, image_alt, image_contain, source_url, paragraphs, is_sample"
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return parseRows(
    "Failed to load admin news articles",
    data as NewsRow[] | null,
    error,
    mapNewsRow,
    newsArticleSchema
  );
}

async function fetchAllAdminEventsInternal(): Promise<CampusEventRecord[]> {
  const supabase = await getRequiredServerClient();
  const { data, error } = await supabase
    .from("campus_events")
    .select(
      "id, slug_key, month, day, title, time_label, location, category, status, sort_order, is_sample"
    )
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  return parseRows(
    "Failed to load admin campus events",
    data as EventRow[] | null,
    error,
    mapEventRow,
    campusEventSchema
  );
}

async function fetchAllAdminStaffInternal(): Promise<StaffMemberRecord[]> {
  const supabase = await getRequiredServerClient();
  const { data, error } = await supabase
    .from("staff_members")
    .select("id, name, role, group_type, sort_order, is_active")
    .order("group_type", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  return parseRows(
    "Failed to load admin staff directory",
    data as StaffRow[] | null,
    error,
    mapStaffRow,
    staffMemberSchema
  );
}

async function fetchAdminSectionDataInternal(): Promise<AdminSectionData> {
  const result: AdminSectionData = {
    campusProfile: getDefaultCampusProfile(),
    admissionsConfig: getDefaultAdmissionsConfig(),
    academicsConfig: getDefaultAcademicsConfig(),
    campusLifeConfig: getDefaultCampusLifeConfig(),
    presentKeys: [],
  };

  const supabase = await getRequiredServerClient();
  const { data, error } = await supabase
    .from("site_sections")
    .select("section_key, data");

  if (error) {
    throw formatQueryError("Failed to load admin site sections", error);
  }
  if (!Array.isArray(data)) {
    throw new Error("Failed to load admin site sections: unexpected non-array response.");
  }

  for (const row of data) {
    const keyParse = siteSectionKeySchema.safeParse(row.section_key);
    if (!keyParse.success) {
      continue;
    }

    const key = keyParse.data;
    if (key === "campus_profile") {
      const parsed = siteSectionSchemas.campus_profile.safeParse(row.data);
      if (parsed.success) {
        result.campusProfile = parsed.data;
        result.presentKeys.push(key);
      }
    } else if (key === "admissions_config") {
      const parsed = siteSectionSchemas.admissions_config.safeParse(row.data);
      if (parsed.success) {
        result.admissionsConfig = parsed.data;
        result.presentKeys.push(key);
      }
    } else if (key === "academics_config") {
      const parsed = siteSectionSchemas.academics_config.safeParse(row.data);
      if (parsed.success) {
        result.academicsConfig = parsed.data;
        result.presentKeys.push(key);
      }
    } else if (key === "campus_life_config") {
      const parsed = siteSectionSchemas.campus_life_config.safeParse(row.data);
      if (parsed.success) {
        result.campusLifeConfig = parsed.data;
        result.presentKeys.push(key);
      }
    }
  }

  return result;
}

async function fetchAdminUsersListInternal(): Promise<AdminUserRecord[]> {
  const useServiceClient = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
  const client = useServiceClient
    ? createAdminServiceClient()
    : await getRequiredServerClient();

  const { data, error } = await client
    .from("admin_users")
    .select("user_id, email, display_name, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    throw formatQueryError("Failed to load admin users", error);
  }
  if (!Array.isArray(data)) {
    throw new Error("Failed to load admin users: unexpected non-array response.");
  }

  const users: AdminUserRecord[] = [];
  for (const row of data as AdminUserRow[]) {
    if (typeof row.user_id !== "string" || typeof row.email !== "string") {
      continue;
    }
    users.push({
      userId: row.user_id,
      email: row.email,
      displayName: typeof row.display_name === "string" ? row.display_name : null,
      createdAt: typeof row.created_at === "string" ? row.created_at : "",
    });
  }
  return users;
}

/**
 * Uncached admin query returning both published and draft news articles.
 */
export async function getAllAdminNews(): Promise<NewsArticleRecord[]> {
  await requireVerifiedAdmin();
  return fetchAllAdminNewsInternal();
}

/**
 * Uncached admin query returning both published and draft campus events.
 */
export async function getAllAdminEvents(): Promise<CampusEventRecord[]> {
  await requireVerifiedAdmin();
  return fetchAllAdminEventsInternal();
}

/**
 * Uncached admin query returning both active and inactive staff directory entries.
 */
export async function getAllAdminStaff(): Promise<StaffMemberRecord[]> {
  await requireVerifiedAdmin();
  return fetchAllAdminStaffInternal();
}

/**
 * Uncached admin query returning all 4 composite site_sections payloads with typed static defaults.
 */
export async function getAdminSectionData(): Promise<AdminSectionData> {
  await requireVerifiedAdmin();
  return fetchAdminSectionDataInternal();
}

/**
 * Return the allowlisted admin accounts list for /admin/accounts.
 * Enforces verified admin authorization first; uses service role when available to bypass own-row RLS.
 */
export async function getAdminUsersList(): Promise<AdminUserRecord[]> {
  await requireVerifiedAdmin();
  return fetchAdminUsersListInternal();
}

/**
 * Uncached overview counts and seed status for the /admin dashboard.
 */
export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const configured = isSupabaseConfigured();
  if (!configured) {
    return {
      isConfigured: false,
      newsPublishedCount: 0,
      newsDraftCount: 0,
      eventsPublishedCount: 0,
      eventsDraftCount: 0,
      staffActiveCount: 0,
      staffInactiveCount: 0,
      sectionsCount: 0,
      adminUsersCount: 0,
      isSeeded: false,
    };
  }

  await requireVerifiedAdmin();

  const [news, events, staff, sections, admins] = await Promise.all([
    fetchAllAdminNewsInternal(),
    fetchAllAdminEventsInternal(),
    fetchAllAdminStaffInternal(),
    fetchAdminSectionDataInternal(),
    fetchAdminUsersListInternal(),
  ]);

  const newsPublishedCount = news.filter((item) => item.status === "published").length;
  const newsDraftCount = news.length - newsPublishedCount;
  const eventsPublishedCount = events.filter((item) => item.status === "published").length;
  const eventsDraftCount = events.length - eventsPublishedCount;
  const staffActiveCount = staff.filter((member) => member.isActive).length;
  const staffInactiveCount = staff.length - staffActiveCount;
  const sectionsCount = sections.presentKeys.length;

  return {
    isConfigured: true,
    newsPublishedCount,
    newsDraftCount,
    eventsPublishedCount,
    eventsDraftCount,
    staffActiveCount,
    staffInactiveCount,
    sectionsCount,
    adminUsersCount: admins.length,
    isSeeded:
      news.length > 0 ||
      events.length > 0 ||
      staff.length > 0 ||
      sectionsCount > 0,
  };
}
