"use server";

import type { ZodType } from "zod";
import { requireVerifiedAdmin } from "@/lib/cms/auth";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import {
  academicsConfigSchema,
  admissionsConfigSchema,
  campusLifeConfigSchema,
  campusProfileSchema,
  type SiteSectionKey,
} from "@/lib/cms/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface SectionActionResult {
  ok: boolean;
  error?: string;
}

export async function saveValidatedSiteSection<T>(params: {
  sectionKey: SiteSectionKey;
  schema: ZodType<T>;
  input: unknown;
  tags: string[];
  paths: string[];
}): Promise<SectionActionResult> {
  let admin;
  try {
    admin = await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const parsed = params.schema.safeParse(params.input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      error: issue
        ? `${issue.path.join(".") || params.sectionKey}: ${issue.message}`
        : `Invalid ${params.sectionKey} configuration.`,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }

  const { error } = await supabase.from("site_sections").upsert(
    {
      section_key: params.sectionKey,
      data: parsed.data,
      updated_by: admin.userId,
    },
    { onConflict: "section_key" }
  );

  if (error) {
    return { ok: false, error: `Failed to save ${params.sectionKey}: ${error.message}` };
  }

  revalidateCmsContent(params.tags, params.paths);
  return { ok: true };
}

export async function saveCampusProfileAction(input: unknown): Promise<SectionActionResult> {
  return saveValidatedSiteSection({
    sectionKey: "campus_profile",
    schema: campusProfileSchema,
    input,
    tags: ["cms:campus_profile"],
    paths: ["/about", "/admissions", "/news-events"],
  });
}

export async function saveAdmissionsConfigAction(input: unknown): Promise<SectionActionResult> {
  return saveValidatedSiteSection({
    sectionKey: "admissions_config",
    schema: admissionsConfigSchema,
    input,
    tags: ["cms:admissions_config"],
    paths: ["/admissions", "/campus-life"],
  });
}

export async function saveAcademicsConfigAction(input: unknown): Promise<SectionActionResult> {
  return saveValidatedSiteSection({
    sectionKey: "academics_config",
    schema: academicsConfigSchema,
    input,
    tags: ["cms:academics_config"],
    paths: ["/academics"],
  });
}

export async function saveCampusLifeConfigAction(input: unknown): Promise<SectionActionResult> {
  return saveValidatedSiteSection({
    sectionKey: "campus_life_config",
    schema: campusLifeConfigSchema,
    input,
    tags: ["cms:campus_life_config"],
    paths: ["/campus-life", "/admissions"],
  });
}
