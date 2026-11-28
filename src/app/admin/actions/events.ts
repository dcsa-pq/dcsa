"use server";

import { requireVerifiedAdmin } from "@/lib/cms/auth";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import { campusEventSchema } from "@/lib/cms/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface EventActionResult {
  ok: boolean;
  dbId?: number;
  error?: string;
}

export async function saveEventAction(input: unknown): Promise<EventActionResult> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const parsed = campusEventSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      error: issue ? `${issue.path.join(".") || "event"}: ${issue.message}` : "Invalid event data.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }

  const {
    dbId,
    id: slugKey,
    month,
    day,
    title,
    time,
    location,
    category,
    status,
    sortOrder,
    isSample,
  } = parsed.data;

  const rowPayload = {
    slug_key: slugKey,
    month,
    day,
    title,
    time_label: time,
    location,
    category,
    status,
    sort_order: sortOrder,
    is_sample: isSample ?? false,
  };

  if (dbId) {
    const { data, error } = await supabase
      .from("campus_events")
      .update(rowPayload)
      .eq("id", dbId)
      .select("id")
      .single();

    if (error) {
      return { ok: false, error: `Failed to update event: ${error.message}` };
    }
    revalidateCmsContent(["cms:events"], ["/news-events"]);
    return { ok: true, dbId: (data as { id?: number } | null)?.id ?? dbId };
  }

  const { data, error } = await supabase
    .from("campus_events")
    .insert(rowPayload)
    .select("id")
    .single();

  if (error) {
    return { ok: false, error: `Failed to create event: ${error.message}` };
  }

  revalidateCmsContent(["cms:events"], ["/news-events"]);
  return { ok: true, dbId: (data as { id?: number } | null)?.id };
}

export async function toggleEventStatusAction(
  dbId: number,
  nextStatus: "published" | "draft"
): Promise<EventActionResult> {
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
    .from("campus_events")
    .update({ status: nextStatus })
    .eq("id", dbId);

  if (error) {
    return { ok: false, error: `Failed to change event status: ${error.message}` };
  }

  revalidateCmsContent(["cms:events"], ["/news-events"]);
  return { ok: true, dbId };
}

export async function moveEventOrderAction(
  updates: Array<{ dbId: number; sortOrder: number }>
): Promise<EventActionResult> {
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

  for (const item of updates) {
    const { error } = await supabase
      .from("campus_events")
      .update({ sort_order: item.sortOrder })
      .eq("id", item.dbId);

    if (error) {
      return { ok: false, error: `Failed to reorder event ${item.dbId}: ${error.message}` };
    }
  }

  revalidateCmsContent(["cms:events"], ["/news-events"]);
  return { ok: true };
}

export async function deleteEventAction(dbId: number): Promise<EventActionResult> {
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

  const { error } = await supabase.from("campus_events").delete().eq("id", dbId);
  if (error) {
    return { ok: false, error: `Failed to delete event: ${error.message}` };
  }

  revalidateCmsContent(["cms:events"], ["/news-events"]);
  return { ok: true };
}
