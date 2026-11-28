"use server";

import { requireVerifiedAdmin } from "@/lib/cms/auth";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import { staffMemberSchema } from "@/lib/cms/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LeadershipActionResult {
  ok: boolean;
  dbId?: number;
  error?: string;
}

export async function saveStaffMemberAction(input: unknown): Promise<LeadershipActionResult> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const parsed = staffMemberSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      error: issue ? `${issue.path.join(".") || "staff"}: ${issue.message}` : "Invalid staff data.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }

  const { dbId, name, role, groupType, sortOrder, isActive } = parsed.data;
  const rowPayload = {
    name,
    role,
    group_type: groupType,
    sort_order: sortOrder,
    is_active: isActive,
  };

  if (dbId) {
    const { data, error } = await supabase
      .from("staff_members")
      .update(rowPayload)
      .eq("id", dbId)
      .select("id")
      .single();

    if (error) {
      return { ok: false, error: `Failed to update staff entry: ${error.message}` };
    }
    revalidateCmsContent(["cms:staff"], ["/about"]);
    return { ok: true, dbId: (data as { id?: number } | null)?.id ?? dbId };
  }

  const { data, error } = await supabase
    .from("staff_members")
    .insert(rowPayload)
    .select("id")
    .single();

  if (error) {
    return { ok: false, error: `Failed to create staff entry: ${error.message}` };
  }

  revalidateCmsContent(["cms:staff"], ["/about"]);
  return { ok: true, dbId: (data as { id?: number } | null)?.id };
}

export async function moveStaffOrderAction(
  updates: Array<{ dbId: number; sortOrder: number }>
): Promise<LeadershipActionResult> {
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
      .from("staff_members")
      .update({ sort_order: item.sortOrder })
      .eq("id", item.dbId);

    if (error) {
      return { ok: false, error: `Failed to reorder staff ${item.dbId}: ${error.message}` };
    }
  }

  revalidateCmsContent(["cms:staff"], ["/about"]);
  return { ok: true };
}

export async function deleteStaffMemberAction(dbId: number): Promise<LeadershipActionResult> {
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

  const { error } = await supabase.from("staff_members").delete().eq("id", dbId);
  if (error) {
    return { ok: false, error: `Failed to delete staff member: ${error.message}` };
  }

  revalidateCmsContent(["cms:staff"], ["/about"]);
  return { ok: true };
}
