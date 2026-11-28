"use server";

import { requireVerifiedAdmin } from "@/lib/cms/auth";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import { newsArticleSchema } from "@/lib/cms/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface ActionResult {
  ok: boolean;
  dbId?: number;
  error?: string;
}

export async function saveNewsAction(input: unknown): Promise<ActionResult> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const parsed = newsArticleSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      error: issue ? `${issue.path.join(".") || "news"}: ${issue.message}` : "Invalid news data.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }

  const {
    dbId,
    slug,
    title,
    category,
    status,
    publishedLabel,
    sortOrder,
    summary,
    image,
    imageAlt,
    imageContain,
    sourceUrl,
    isSample,
    paragraphs,
  } = parsed.data;

  const rowPayload = {
    slug,
    title,
    category,
    status,
    published_label: publishedLabel,
    sort_order: sortOrder,
    summary,
    image_url: image,
    image_alt: imageAlt,
    image_contain: imageContain ?? false,
    source_url: sourceUrl ?? null,
    is_sample: isSample ?? false,
    paragraphs,
  };

  if (dbId) {
    const { data, error } = await supabase
      .from("news_articles")
      .update(rowPayload)
      .eq("id", dbId)
      .select("id")
      .single();

    if (error) {
      return { ok: false, error: `Failed to update announcement: ${error.message}` };
    }
    revalidateCmsContent(["cms:news"], ["/news-events", `/news-events/${slug}`]);
    return { ok: true, dbId: (data as { id?: number } | null)?.id ?? dbId };
  }

  const { data, error } = await supabase
    .from("news_articles")
    .insert(rowPayload)
    .select("id")
    .single();

  if (error) {
    return { ok: false, error: `Failed to create announcement: ${error.message}` };
  }

  revalidateCmsContent(["cms:news"], ["/news-events", `/news-events/${slug}`]);
  return { ok: true, dbId: (data as { id?: number } | null)?.id };
}

export async function toggleNewsStatusAction(
  dbId: number,
  nextStatus: "published" | "draft",
  slug: string
): Promise<ActionResult> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }

  const { error } = await supabase
    .from("news_articles")
    .update({ status: nextStatus })
    .eq("id", dbId);

  if (error) {
    return { ok: false, error: `Failed to change status: ${error.message}` };
  }

  revalidateCmsContent(["cms:news"], ["/news-events", `/news-events/${slug}`]);
  return { ok: true, dbId };
}

export async function deleteNewsAction(dbId: number, slug: string): Promise<ActionResult> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }

  const { error } = await supabase.from("news_articles").delete().eq("id", dbId);
  if (error) {
    return { ok: false, error: `Failed to delete announcement: ${error.message}` };
  }

  revalidateCmsContent(["cms:news"], ["/news-events", `/news-events/${slug}`]);
  return { ok: true };
}
