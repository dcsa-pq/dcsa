import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getDefaultAcademicsConfig,
  getDefaultAdmissionsConfig,
  getDefaultCampusEvents,
  getDefaultCampusLeadership,
  getDefaultCampusLifeConfig,
  getDefaultCampusProfile,
  getDefaultNewsArticles,
  type SiteSectionKey,
} from "@/lib/cms/schemas";

export interface SeedResult {
  seededCounts: Record<string, number>;
  skippedExisting: string[];
}

function formatSeedError(target: string, error: unknown): Error {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return new Error(`Seed failed on ${target}: ${(error as { message: string }).message}`);
  }
  return new Error(`Seed failed on ${target}: ${String(error)}`);
}

async function seedListTableIfEmpty(
  client: SupabaseClient,
  table: "news_articles" | "campus_events" | "staff_members",
  rows: Array<Record<string, unknown>>,
  result: SeedResult
): Promise<void> {
  const { count, error: countError } = await client
    .from(table)
    .select("id", { count: "exact", head: true });

  if (countError) {
    throw formatSeedError(table, countError);
  }

  if ((count ?? 0) > 0) {
    result.seededCounts[table] = 0;
    result.skippedExisting.push(table);
    return;
  }

  if (rows.length === 0) {
    result.seededCounts[table] = 0;
    return;
  }

  const { error: insertError } = await client.from(table).insert(rows);
  if (insertError) {
    throw formatSeedError(table, insertError);
  }
  result.seededCounts[table] = rows.length;
}

/**
 * Idempotently populate Supabase CMS tables with verified static campus data.
 * Existing populated tables or site_sections keys are preserved without overwriting.
 */
export async function seedCampusContent(client: SupabaseClient): Promise<SeedResult> {
  const result: SeedResult = {
    seededCounts: {
      news_articles: 0,
      campus_events: 0,
      staff_members: 0,
      site_sections: 0,
    },
    skippedExisting: [],
  };

  const newsRows = getDefaultNewsArticles().map((article, index) => ({
    slug: article.slug,
    title: article.title,
    category: article.category,
    status: article.status,
    published_label: article.publishedLabel,
    sort_order: article.sortOrder ?? index,
    summary: article.summary,
    image_url: article.image,
    image_alt: article.imageAlt,
    image_contain: article.imageContain ?? false,
    source_url: article.sourceUrl ?? null,
    paragraphs: article.paragraphs,
    is_sample: article.isSample ?? false,
  }));

  await seedListTableIfEmpty(client, "news_articles", newsRows, result);

  const eventRows = getDefaultCampusEvents().map((evt, index) => ({
    slug_key: evt.id,
    month: evt.month,
    day: evt.day,
    title: evt.title,
    time_label: evt.time,
    location: evt.location,
    category: evt.category,
    status: evt.status,
    sort_order: evt.sortOrder ?? index,
    is_sample: evt.isSample ?? false,
  }));

  await seedListTableIfEmpty(client, "campus_events", eventRows, result);

  const leadership = getDefaultCampusLeadership();
  const staffRows = [
    ...leadership.administration.map((m, idx) => ({
      name: m.name,
      role: m.role,
      group_type: "administration",
      sort_order: idx,
      is_active: true,
    })),
    ...leadership.coordinators.map((m, idx) => ({
      name: m.name,
      role: m.role,
      group_type: "coordinators",
      sort_order: idx,
      is_active: true,
    })),
    ...leadership.faculty.map((m, idx) => ({
      name: m.name,
      role: m.role,
      group_type: "faculty",
      sort_order: idx,
      is_active: true,
    })),
  ];

  await seedListTableIfEmpty(client, "staff_members", staffRows, result);

  const { data: existingSections, error: sectionsError } = await client
    .from("site_sections")
    .select("section_key");

  if (sectionsError) {
    throw formatSeedError("site_sections", sectionsError);
  }

  const existingKeys = new Set(
    (Array.isArray(existingSections) ? existingSections : [])
      .map((row) => (row as { section_key?: unknown }).section_key)
      .filter((key): key is string => typeof key === "string")
  );

  const sectionEntries: Array<{ section_key: SiteSectionKey; data: unknown }> = [
    { section_key: "campus_profile", data: getDefaultCampusProfile() },
    { section_key: "admissions_config", data: getDefaultAdmissionsConfig() },
    { section_key: "academics_config", data: getDefaultAcademicsConfig() },
    { section_key: "campus_life_config", data: getDefaultCampusLifeConfig() },
  ];

  const missingSections = sectionEntries.filter((entry) => {
    if (existingKeys.has(entry.section_key)) {
      result.skippedExisting.push(`site_sections:${entry.section_key}`);
      return false;
    }
    return true;
  });

  if (missingSections.length > 0) {
    const { error: upsertError } = await client
      .from("site_sections")
      .upsert(missingSections, { onConflict: "section_key", ignoreDuplicates: true });

    if (upsertError) {
      throw formatSeedError("site_sections", upsertError);
    }
    result.seededCounts.site_sections = missingSections.length;
  }

  return result;
}

/**
 * Link an existing Supabase Auth user by email into public.admin_users.
 * Returns whether the user was linked, or throws if Auth lookup fails.
 */
export async function ensureAdminUserAllowlist(
  client: SupabaseClient,
  email: string
): Promise<{ linked: boolean; message: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    return { linked: false, message: "No admin email specified." };
  }

  let page = 1;
  const perPage = 200;
  let matchedUser: { id: string; email?: string } | undefined;

  while (true) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw formatSeedError("auth.admin.listUsers", error);
    }
    const users = data?.users ?? [];
    matchedUser = users.find((u) => u.email?.toLowerCase() === normalizedEmail);
    if (matchedUser || users.length < perPage) {
      break;
    }
    page += 1;
  }

  if (!matchedUser) {
    return {
      linked: false,
      message: `Auth user "${normalizedEmail}" was not found yet. Create them in Supabase Dashboard -> Authentication -> Users first, then re-run.`,
    };
  }

  const { error: upsertError } = await client
    .from("admin_users")
    .upsert(
      {
        user_id: matchedUser.id,
        email: matchedUser.email ?? normalizedEmail,
      },
      { onConflict: "user_id" }
    );

  if (upsertError) {
    throw formatSeedError("admin_users", upsertError);
  }

  return {
    linked: true,
    message: `Linked ${matchedUser.email ?? normalizedEmail} (${matchedUser.id}) in public.admin_users.`,
  };
}
