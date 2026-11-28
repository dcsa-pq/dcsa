import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AdminPageHeader, StatusBanner } from "@/components/admin/AdminFormPrimitives";
import { SeedDatabaseButton } from "@/components/admin/SeedDatabaseButton";
import { getAdminOverviewStats } from "@/lib/cms/admin-queries";
import { getCurrentAdmin } from "@/lib/cms/auth";

const SECTION_LINKS = [
  {
    title: "News & Advisories",
    description: "Publish announcements, holiday advisories, and student event highlights with Draft support.",
    href: "/admin/news",
  },
  {
    title: "Campus Events Calendar",
    description: "Add, reorder, draft, or update scheduled campus dates and venues.",
    href: "/admin/events",
  },
  {
    title: "Campus Profile, Hero & Story",
    description: "Edit homepage hero headline/photo, phone, office hours, mission, vision, and Sucat landmarks.",
    href: "/admin/profile",
  },
  {
    title: "Admissions, 2026 Perks & FAQs",
    description: "Update K–JHS Free Tuition, SHS DepEd Voucher perks, Bring-a-Friend reward, checklists, and FAQs.",
    href: "/admin/admissions",
  },
  {
    title: "Academics & Strands",
    description: "Manage K–10 levels, 2026 Academic & TechPro SHS strands, BSIT roadmap, and Soon to Offer degrees.",
    href: "/admin/academics",
  },
  {
    title: "Campus Life & Uniforms",
    description: "Update computer lab/classroom facilities, 5-frame highlight strip photos, and Uniform Guide rules.",
    href: "/admin/campus-life",
  },
  {
    title: "Leadership & Faculty",
    description: "Maintain campus administrators, coordinators, and Basic Ed / SHS teaching faculty roster.",
    href: "/admin/leadership",
  },
  {
    title: "Admin Accounts & Passwords",
    description: "Add new staff admins with temporary passwords, reset colleague passwords, or change your own password.",
    href: "/admin/accounts",
  },
] as const;

export default async function AdminOverviewPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return null;
  }

  const stats = await getAdminOverviewStats();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Campus Content Control"
        title="Admin Overview"
        description="Review live database counts and manage all editable sections of the Datamex College of Saint Adeline – Parañaque site."
      />

      <div className="space-y-6 p-6">
        {!stats.isSeeded && (
          <StatusBanner
            kind="info"
            message="Your Supabase CMS tables are currently empty. Public pages are showing verified fallback copy until you seed initial content below."
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="border border-border-hairline bg-surface-white p-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
              News &amp; Notices
            </p>
            <p className="mt-1 font-serif text-[28px] font-bold text-text-primary">
              {stats.newsPublishedCount}
            </p>
            <p className="text-[13px] text-text-secondary">{stats.newsDraftCount} drafts</p>
          </div>

          <div className="border border-border-hairline bg-surface-white p-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
              Campus Events
            </p>
            <p className="mt-1 font-serif text-[28px] font-bold text-text-primary">
              {stats.eventsPublishedCount}
            </p>
            <p className="text-[13px] text-text-secondary">{stats.eventsDraftCount} drafts</p>
          </div>

          <div className="border border-border-hairline bg-surface-white p-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
              Active Staff
            </p>
            <p className="mt-1 font-serif text-[28px] font-bold text-text-primary">
              {stats.staffActiveCount}
            </p>
            <p className="text-[13px] text-text-secondary">{stats.staffInactiveCount} archived</p>
          </div>

          <div className="border border-border-hairline bg-surface-white p-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
              Site Sections
            </p>
            <p className="mt-1 font-serif text-[28px] font-bold text-text-primary">
              {stats.sectionsCount} / 4
            </p>
            <p className="text-[13px] text-text-secondary">Configured blocks</p>
          </div>

          <div className="border border-border-hairline bg-surface-white p-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
              Admin Accounts
            </p>
            <p className="mt-1 font-serif text-[28px] font-bold text-text-primary">
              {stats.adminUsersCount}
            </p>
            <p className="text-[13px] text-text-secondary">Allowlisted staff</p>
          </div>
        </div>

        <SeedDatabaseButton isSeeded={stats.isSeeded} />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {SECTION_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between border border-border-hairline bg-surface-white p-5 transition-colors hover:border-brand-maroon"
            >
              <div>
                <h3 className="font-serif text-[18px] font-semibold text-text-primary group-hover:text-brand-maroon">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-text-secondary">
                  {item.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                Open Editor
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
