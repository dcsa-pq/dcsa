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
const targetUserIdSchema = z.string().trim().pipe(z.uuid("Invalid target user ID format."));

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

    if (!error && data?.user) {
      const { error: upsertError } = await serviceClient.from("admin_users").upsert(
        {
          user_id: data.user.id,
          email: data.user.email ?? parsed.data.email,
          display_name: parsed.data.displayName || null,
        },
        { onConflict: "user_id" }
      );

      if (upsertError) {
        try {
          await serviceClient.auth.admin.deleteUser?.(data.user.id);
        } catch {
          // Best-effort rollback of Auth user when allowlist insert fails.
        }
        return {
          ok: false,
          error: `Account creation rolled back — failed to allowlist in admin_users: ${upsertError.message}`,
        };
      }

      revalidatePath("/admin/accounts");
      return { ok: true };
    }

    if (error && /already.*(registered|exists)/i.test(error.message)) {
      const { data: listed } = await serviceClient.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      const existingAuthUser = listed?.users?.find(
        (user) => user.email?.toLowerCase() === parsed.data.email.toLowerCase()
      );

      if (existingAuthUser) {
        const { data: existingAdmin } = await serviceClient
          .from("admin_users")
          .select("user_id")
          .eq("user_id", existingAuthUser.id)
          .maybeSingle();

        if (existingAdmin) {
          return { ok: false, error: "An admin account with this email already exists." };
        }

        const { error: updateAuthError } = await serviceClient.auth.admin.updateUserById(
          existingAuthUser.id,
          { password: parsed.data.password, email_confirm: true }
        );
        if (updateAuthError) {
          return { ok: false, error: `Failed to restore Auth account: ${updateAuthError.message}` };
        }

        const { error: repromoteError } = await serviceClient.from("admin_users").upsert(
          {
            user_id: existingAuthUser.id,
            email: existingAuthUser.email ?? parsed.data.email,
            display_name: parsed.data.displayName || null,
          },
          { onConflict: "user_id" }
        );
        if (repromoteError) {
          return {
            ok: false,
            error: `Updated Auth password, but failed to allowlist in admin_users: ${repromoteError.message}`,
          };
        }

        revalidatePath("/admin/accounts");
        return { ok: true };
      }
    }

    return {
      ok: false,
      error: error?.message ?? "Failed to create Auth account for admin.",
    };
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

  const parsedTarget = targetUserIdSchema.safeParse(targetUserId);
  if (!parsedTarget.success) {
    return {
      ok: false,
      error: parsedTarget.error.issues[0]?.message ?? "Valid target user ID is required.",
    };
  }

  const parsedPass = passwordSchema.safeParse(newPassword);
  if (!parsedPass.success) {
    return {
      ok: false,
      error: parsedPass.error.issues[0]?.message ?? "Password must be at least 8 characters.",
    };
  }

  try {
    const normalizedTargetId = parsedTarget.data.toLowerCase();
    const serviceClient = createAdminServiceClient();
    const { error } = await serviceClient.auth.admin.updateUserById(normalizedTargetId, {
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

  const parsedTarget = targetUserIdSchema.safeParse(targetUserId);
  if (!parsedTarget.success) {
    return {
      ok: false,
      error: parsedTarget.error.issues[0]?.message ?? "Valid target user ID is required.",
    };
  }

  const normalizedTargetId = parsedTarget.data.toLowerCase();
  if (caller.userId.toLowerCase() === normalizedTargetId) {
    return { ok: false, error: "Cannot remove your own admin access." };
  }

  try {
    const serviceClient = createAdminServiceClient();
    const { error } = await serviceClient
      .from("admin_users")
      .delete()
      .eq("user_id", normalizedTargetId);

    if (error) {
      return { ok: false, error: `Failed to revoke admin access: ${error.message}` };
    }

    if (serviceClient.auth?.admin?.deleteUser) {
      const { error: deleteAuthError } = await serviceClient.auth.admin.deleteUser(
        normalizedTargetId
      );
      if (deleteAuthError && !/not found/i.test(deleteAuthError.message)) {
        return {
          ok: false,
          error: `Allowlist revoked, but failed to delete Auth account: ${deleteAuthError.message}`,
        };
      }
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
