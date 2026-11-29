"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface LoginActionState {
  error?: string;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error: "Supabase is not configured yet. Add your URL and keys in .env.local first.",
    };
  }

  const emailRaw = formData.get("email");
  const passwordRaw = formData.get("password");
  const email = typeof emailRaw === "string" ? emailRaw.trim().toLowerCase() : "";
  const password = typeof passwordRaw === "string" ? passwordRaw : "";

  if (!email || !password) {
    return { error: "Please enter both your admin email address and password." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Unable to initialize authentication client." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    const isBadCredentials =
      !error ||
      /invalid login credentials|invalid_credentials/i.test(error.message) ||
      error.status === 400;
    return {
      error: isBadCredentials
        ? "Invalid email or password."
        : error.message || "Unable to sign in right now. Please try again.",
    };
  }

  const { data: adminRow, error: allowlistError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (allowlistError || !adminRow) {
    await supabase.auth.signOut();
    return {
      error:
        "This account is not listed as an authorized DCSA Admin. Contact the campus system owner.",
    };
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
