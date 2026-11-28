"use server";

import { requireVerifiedAdmin } from "@/lib/cms/auth";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import { seedCampusContent, type SeedResult } from "@/lib/cms/seed";
import { createAdminServiceClient } from "@/lib/supabase/server";

export async function seedCmsAction(): Promise<{
  ok: boolean;
  result?: SeedResult;
  error?: string;
}> {
  try {
    await requireVerifiedAdmin();
    const serviceClient = createAdminServiceClient();
    const result = await seedCampusContent(serviceClient);
    revalidateCmsContent(
      [
        "cms:news",
        "cms:events",
        "cms:staff",
        "cms:campus_profile",
        "cms:admissions_config",
        "cms:academics_config",
        "cms:campus_life_config",
      ],
      ["/about", "/academics", "/admissions", "/campus-life", "/news-events"]
    );
    return { ok: true, result };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to seed default campus content.",
    };
  }
}
