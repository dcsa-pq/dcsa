"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Building2,
  Calendar,
  ExternalLink,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions/auth";
import { AdminNoticeHost } from "@/components/admin/AdminNoticeHost";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "News & Advisories", href: "/admin/news", icon: Newspaper },
  { label: "Campus Events", href: "/admin/events", icon: Calendar },
  { label: "Campus Profile & Hero", href: "/admin/profile", icon: Building2 },
  { label: "Admissions & Perks", href: "/admin/admissions", icon: FileCheck2 },
  { label: "Academics & Strands", href: "/admin/academics", icon: BookOpen },
  { label: "Campus Life & Uniforms", href: "/admin/campus-life", icon: Building2 },
  { label: "Leadership & Faculty", href: "/admin/leadership", icon: Users },
  { label: "Admin Accounts", href: "/admin/accounts", icon: ShieldCheck },
] as const;

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isCurrent = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-surface-stone text-text-primary">
      {/* Top Workspace Header */}
      <header className="sticky top-0 z-30 h-16 border-b-[3px] border-brand-blue bg-brand-maroon text-text-inverse">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle admin menu"
              className="inline-flex h-9 w-9 items-center justify-center border border-white/40 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <Link href="/admin" className="flex items-center gap-2.5">
              <img
                src="/images/dcsa-crest.png"
                alt="DCSA Parañaque Crest"
                className="h-8 w-8 bg-surface-white object-contain p-0.5"
              />
              <div>
                <p className="font-serif text-[15px] font-bold leading-none">
                  DCSA Parañaque CMS
                </p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-text-inverse-muted">
                  Staff Admin Workspace
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-[13px] text-text-inverse-muted md:inline">
              {adminEmail}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 border border-white/50 px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] hover:bg-surface-white hover:text-brand-maroon"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 border border-white bg-surface-white px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-brand-maroon hover:bg-surface-stone"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[260px_1fr]">
        {/* Sidebar Navigation (fixed height sticky beneath header on desktop) */}
        <aside
          className={`border-b border-border-hairline bg-surface-white lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:self-start lg:overflow-y-auto lg:border-b-0 lg:border-r ${
            mobileNavOpen ? "block" : "hidden lg:block"
          }`}
        >
          <nav aria-label="Admin sections" className="p-3">
            <ul className="space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const active = isCurrent(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2.5 border px-3.5 py-2.5 text-[14px] font-semibold transition-colors ${
                        active
                          ? "border-brand-maroon bg-brand-maroon text-text-inverse"
                          : "border-transparent text-text-primary hover:border-border-hairline hover:bg-surface-stone"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Workspace Content */}
        <main className="min-w-0">{children}</main>
      </div>
      <AdminNoticeHost />
    </div>
  );
}
