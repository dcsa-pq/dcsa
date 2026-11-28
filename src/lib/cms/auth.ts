import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface VerifiedAdmin {
  userId: string;
  email: string;
  displayName: string | null;
}

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized: verified DCSA admin account required.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * Verify the live Supabase Auth session via getUser() and check public.admin_users allowlist membership.
 * Never trusts user_metadata or unverified session claims for authorization.
 */
export async function getCurrentAdmin(): Promise<VerifiedAdmin | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return null;
    }

    const { data: adminRow, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id, email, display_name")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !adminRow) {
      return null;
    }

    if (typeof adminRow.user_id === "string" && adminRow.user_id !== user.id) {
      return null;
    }

    const email =
      typeof adminRow.email === "string" && adminRow.email.trim().length > 0
        ? adminRow.email
        : (user.email ?? "");

    return {
      userId: user.id,
      email,
      displayName: typeof adminRow.display_name === "string" ? adminRow.display_name : null,
    };
  } catch {
    return null;
  }
}

/**
 * Enforce an active, allowlisted DCSA admin session, throwing UnauthorizedError otherwise.
 */
export async function requireVerifiedAdmin(): Promise<VerifiedAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new UnauthorizedError();
  }
  return admin;
}
