import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/admin/actions/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCurrentAdmin } from "@/lib/cms/auth";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-stone px-4">
        <div className="max-w-lg border border-border-hairline bg-surface-white p-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
            Setup Required
          </p>
          <h1 className="mt-2 font-serif text-[26px] font-semibold text-text-primary">
            Supabase Configuration Missing
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, and{" "}
            <code>SUPABASE_SERVICE_ROLE_KEY</code> to <code>.env.local</code>, then run{" "}
            <code>supabase/migrations/001_cms_schema.sql</code> in Supabase SQL Editor.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-block border border-brand-maroon px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-maroon hover:bg-brand-maroon hover:text-text-inverse"
            >
              Return to Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    const supabase = await createSupabaseServerClient();
    const { data } = supabase
      ? await supabase.auth.getUser()
      : { data: { user: null } };

    if (data?.user) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface-stone px-4">
          <div className="max-w-lg border border-border-hairline bg-surface-white p-8">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
              Access Restricted
            </p>
            <h1 className="mt-2 font-serif text-[26px] font-semibold text-text-primary">
              Not Authorized for DCSA Admin
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              You are signed in as <strong>{data.user.email ?? data.user.id}</strong>, which is
              not allowlisted in <code>public.admin_users</code>. Sign out or contact the campus
              system owner to grant access.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="border border-brand-maroon bg-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark"
                >
                  Sign Out
                </button>
              </form>
              <Link
                href="/"
                className="border border-border-hairline px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-primary hover:border-brand-blue"
              >
                View Public Site
              </Link>
            </div>
          </div>
        </div>
      );
    }

    redirect("/admin/login");
  }

  return <AdminShell adminEmail={admin.email}>{children}</AdminShell>;
}
