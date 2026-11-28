import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { StatusBanner } from "@/components/admin/AdminFormPrimitives";
import { getCurrentAdmin } from "@/lib/cms/auth";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Staff Admin Sign In",
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams = Promise.resolve({}),
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (admin) {
    redirect("/admin");
  }

  const resolvedParams = await searchParams;
  const configured = isSupabaseConfigured();
  const initialError =
    resolvedParams.error === "config"
      ? "Supabase environment variables are missing or invalid in .env.local."
      : undefined;

  return (
    <div className="flex min-h-screen flex-col justify-center bg-surface-stone px-4 py-12">
      <div className="mx-auto w-full max-w-md border border-border-hairline bg-surface-white">
        <div className="border-b-[3px] border-brand-blue bg-brand-maroon px-7 py-6 text-text-inverse">
          <div className="flex items-center gap-3">
            <img
              src="/images/dcsa-crest.png"
              alt="DCSA Parañaque Crest"
              className="h-12 w-12 bg-surface-white object-contain p-1"
            />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-text-inverse-muted">
                DCSA Parañaque Campus CMS
              </p>
              <h1 className="mt-0.5 font-serif text-[22px] font-bold leading-tight">
                Staff Admin Sign In
              </h1>
            </div>
          </div>
        </div>

        <div className="p-7">
          {!configured && (
            <div className="mb-5">
              <StatusBanner
                kind="info"
                message="Supabase keys are not configured in .env.local yet. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY first."
              />
            </div>
          )}

          <LoginForm initialError={initialError} />

          <div className="mt-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-brand-blue hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Public Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
