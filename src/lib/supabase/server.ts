import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

interface SupabasePublicConfig {
  url: string;
  publishableKey: string;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function getSupabasePublicConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey || !isValidHttpUrl(url)) {
    return null;
  }

  return { url, publishableKey };
}

/**
 * Return true when valid public Supabase URL and publishable key are configured.
 */
export function isSupabaseConfigured(): boolean {
  return getSupabasePublicConfig() !== null;
}

/**
 * Create a cookie-free anonymous Supabase client for public or cached queries.
 * Returns null if env vars are missing or malformed.
 */
export function createSupabasePublicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey) {
    return null;
  }

  try {
    return createClient(url, publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  } catch {
    return null;
  }
}

/**
 * Create a request-scoped, cookie-aware Supabase SSR client for Server Components and Server Actions.
 * Returns null if Supabase public env vars are missing or malformed.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const config = getSupabasePublicConfig();
  if (!config) {
    return null;
  }

  try {
    const cookieStore = await cookies();
    return createServerClient(config.url, config.publishableKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot mutate response cookies directly; src/proxy.ts handles refresh writes.
          }
        },
      },
    });
  } catch {
    return null;
  }
}

/**
 * Create a server-only Supabase service-role client for admin account provisioning and seeding.
 * Throws explicitly when invoked outside a server runtime or when required env vars are missing.
 */
export function createAdminServiceClient(): SupabaseClient {
  if (typeof window !== "undefined" && typeof process?.versions?.node !== "string") {
    throw new Error("createAdminServiceClient() can only be executed on the server.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url || !isValidHttpUrl(url)) {
    throw new Error(
      "Missing or invalid NEXT_PUBLIC_SUPABASE_URL for admin service client."
    );
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY. Admin service operations require SUPABASE_SERVICE_ROLE_KEY on the server."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
