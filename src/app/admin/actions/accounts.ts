"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireVerifiedAdmin } from "@/lib/cms/auth";
import { createAdminServiceClient, createSupabaseServerClient } from "@/lib/supabase/server";

const createAccountSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email({ error: "Valid email is required." })),
  password: z.string().min(8, "Initial password must be at least 8 characters."),
  displayName: z.string().trim().optional(),
});

const passwordSchema = z.string().min(8, "Password must be at least 8 characters.");

export interface AccountActionResult {
  ok: boolean;
  error?: string;
}

export async function createAdminAccountAction(input: unknown): Promise<AccountActionResult> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const parsed = createAccountSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid account details.",
    };
  }

  try {
    const serviceClient = createAdminServiceClient();
    const { data, error } = await serviceClient.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
    });

    if (error || !data?.user) {
      return {
        ok: false,
        error: error?.message ?? "Failed to create Auth account for admin.",
      };
    }

    const { error: upsertError } = await serviceClient.from("admin_users").upsert(
      {
        user_id: data.user.id,
        email: data.user.email ?? parsed.data.email,
        display_name: parsed.data.displayName || null,
      },
      { onConflict: "user_id" }
    );

    if (upsertError) {
      return {
        ok: false,
        error: `Account created, but failed to allowlist in admin_users: ${upsertError.message}`,
      };
    }

    revalidatePath("/admin/accounts");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to create admin account.",
    };
  }
}

export async function resetAdminPasswordAction(
  targetUserId: string,
  newPassword: string
): Promise<AccountActionResult> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const parsedPass = passwordSchema.safeParse(newPassword);
  if (!parsedPass.success) {
    return {
      ok: false,
      error: parsedPass.error.issues[0]?.message ?? "Password must be at least 8 characters.",
    };
  }

  if (!targetUserId.trim()) {
    return { ok: false, error: "Target user ID is required." };
  }

  try {
    const serviceClient = createAdminServiceClient();
    const { error } = await serviceClient.auth.admin.updateUserById(targetUserId, {
      password: parsedPass.data,
    });

    if (error) {
      return { ok: false, error: `Failed to reset colleague password: ${error.message}` };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to reset colleague password.",
    };
  }
}

export async function changeOwnPasswordAction(newPassword: string): Promise<AccountActionResult> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const parsedPass = passwordSchema.safeParse(newPassword);
  if (!parsedPass.success) {
    return {
      ok: false,
      error: parsedPass.error.issues[0]?.message ?? "Password must be at least 8 characters.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase session client is unavailable." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsedPass.data });
  if (error) {
    return { ok: false, error: `Failed to update password: ${error.message}` };
  }

  return { ok: true };
}

export async function revokeAdminAccessAction(
  targetUserId: string
): Promise<AccountActionResult> {
  let caller;
  try {
    caller = await requireVerifiedAdmin();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  if (caller.userId === targetUserId) {
    return { ok: false, error: "Cannot remove your own admin access." };
  }

  try {
    const serviceClient = createAdminServiceClient();
    const { error } = await serviceClient
      .from("admin_users")
      .delete()
      .eq("user_id", targetUserId);

    if (error) {
      return { ok: false, error: `Failed to revoke admin access: ${error.message}` };
    }

    revalidatePath("/admin/accounts");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to revoke admin access.",
    };
  }
}
