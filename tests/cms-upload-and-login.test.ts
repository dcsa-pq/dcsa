import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/cms/auth";

const {
  redirectMock,
  requireVerifiedAdminMock,
  getCurrentAdminMock,
  createSupabaseServerClientMock,
  createAdminServiceClientMock,
  seedCampusContentMock,
  revalidateCmsContentMock,
  isSupabaseConfiguredMock,
  getAdminOverviewStatsMock,
} = vi.hoisted(() => ({
  redirectMock: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  requireVerifiedAdminMock: vi.fn(),
  getCurrentAdminMock: vi.fn(),
  createSupabaseServerClientMock: vi.fn(),
  createAdminServiceClientMock: vi.fn(),
  seedCampusContentMock: vi.fn(),
  revalidateCmsContentMock: vi.fn(),
  isSupabaseConfiguredMock: vi.fn(() => true),
  getAdminOverviewStatsMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirectMock(url),
  usePathname: () => "/admin",
}));

vi.mock("@/lib/cms/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/cms/auth")>();
  return {
    ...actual,
    requireVerifiedAdmin: requireVerifiedAdminMock,
    getCurrentAdmin: getCurrentAdminMock,
  };
});

vi.mock("@/lib/supabase/server", () => ({
  isSupabaseConfigured: isSupabaseConfiguredMock,
  createSupabaseServerClient: createSupabaseServerClientMock,
  createAdminServiceClient: createAdminServiceClientMock,
}));

vi.mock("@/lib/cms/seed", () => ({
  seedCampusContent: seedCampusContentMock,
}));

vi.mock("@/lib/cms/revalidate", () => ({
  revalidateCmsContent: revalidateCmsContentMock,
}));

vi.mock("@/lib/cms/admin-queries", () => ({
  getAdminOverviewStats: getAdminOverviewStatsMock,
}));

import { validateImageUpload } from "@/lib/cms/upload";
import { uploadMediaAction } from "@/app/admin/actions/media";
import { seedCmsAction } from "@/app/admin/actions/seed";
import AdminLoginPage from "@/app/admin/login/page";
import AdminDashboardLayout from "@/app/admin/(dashboard)/layout";

describe("validateImageUpload", () => {
  it("rejects non-image, svg, oversized, and empty files", () => {
    expect("error" in validateImageUpload({ name: "logo.svg", type: "image/svg+xml", size: 1024 })).toBe(true);
    expect("error" in validateImageUpload({ name: "doc.pdf", type: "application/pdf", size: 1024 })).toBe(true);
    expect("error" in validateImageUpload({ name: "note.txt", type: "text/plain", size: 100 })).toBe(true);
    expect("error" in validateImageUpload({ name: "empty.png", type: "image/png", size: 0 })).toBe(true);
    expect(
      "error" in validateImageUpload({ name: "huge.jpg", type: "image/jpeg", size: 5 * 1024 * 1024 + 1 })
    ).toBe(true);
  });

  it("sanitizes filenames into deterministic safe cms/ keys for JPEG, PNG, and WebP", () => {
    const res = validateImageUpload(
      { name: "Campus Event Photo (Final)!!.PNG", type: "image/png", size: 250_000 },
      1700000000000
    );
    expect(res).toEqual({ safeKey: "cms/1700000000000-campus-event-photo-final.png" });

    const webp = validateImageUpload(
      { name: "../../../banner image.webp", type: "image/webp", size: 50_000 },
      1700000000001
    );
    expect(webp).toEqual({ safeKey: "cms/1700000000001-banner-image.webp" });
  });
});

describe("uploadMediaAction & seedCmsAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthorized upload attempts", async () => {
    requireVerifiedAdminMock.mockRejectedValueOnce(new UnauthorizedError());
    const formData = new FormData();
    formData.set("file", new File(["abc"], "photo.jpg", { type: "image/jpeg" }));

    const result = await uploadMediaAction(formData);
    expect(result.error).toMatch(/Unauthorized/i);
    expect(result.url).toBeUndefined();
  });

  it("uploads valid images to campus-media bucket and returns public URL", async () => {
    requireVerifiedAdminMock.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@dcsa.edu.ph",
      displayName: null,
    });
    const uploadMock = vi.fn().mockResolvedValue({ data: { path: "cms/test.jpg" }, error: null });
    const getPublicUrlMock = vi.fn().mockReturnValue({
      data: { publicUrl: "https://example.supabase.co/storage/v1/object/public/campus-media/cms/test.jpg" },
    });
    createSupabaseServerClientMock.mockResolvedValueOnce({
      storage: {
        from: () => ({
          upload: uploadMock,
          getPublicUrl: getPublicUrlMock,
        }),
      },
    });

    const formData = new FormData();
    formData.set("file", new File(["fake-jpeg"], "Campus Banner 2026.jpg", { type: "image/jpeg" }));
    const result = await uploadMediaAction(formData);

    expect(result.error).toBeUndefined();
    expect(result.url).toContain("/storage/v1/object/public/campus-media/");
    expect(uploadMock).toHaveBeenCalledTimes(1);
  });

  it("requires verified admin for seedCmsAction and triggers full revalidation", async () => {
    requireVerifiedAdminMock.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@dcsa.edu.ph",
      displayName: null,
    });
    const fakeService = { from: vi.fn() };
    createAdminServiceClientMock.mockReturnValueOnce(fakeService);
    seedCampusContentMock.mockResolvedValueOnce({
      seededCounts: { news_articles: 4, campus_events: 4, staff_members: 14, site_sections: 4 },
      skippedExisting: [],
    });

    const res = await seedCmsAction();
    expect(res.ok).toBe(true);
    expect(seedCampusContentMock).toHaveBeenCalledWith(fakeService);
    expect(revalidateCmsContentMock).toHaveBeenCalled();
  });
});

describe("AdminLoginPage & AdminDashboardLayout access control", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders invite-only login screen without self-signup or automated password-reset email links", async () => {
    getCurrentAdminMock.mockResolvedValueOnce(null);
    const ui = await AdminLoginPage({ searchParams: Promise.resolve({}) });
    render(ui);

    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign In to Admin/i })).toBeInTheDocument();
    expect(screen.getByText(/campus system owner/i)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Sign Up|Create Account/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Forgot Password|Send Reset Email/i })).toBeNull();
  });

  it("blocks signed-in non-allowlisted users inside AdminDashboardLayout with explicit Access Denied UI", async () => {
    isSupabaseConfiguredMock.mockReturnValueOnce(true);
    getCurrentAdminMock.mockResolvedValueOnce(null);
    createSupabaseServerClientMock.mockResolvedValueOnce({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "outsider-1", email: "outsider@gmail.com" } },
          error: null,
        }),
      },
    });

    const ui = await AdminDashboardLayout({
      children: createElement("div", null, "Secret Dashboard"),
    });
    render(ui);

    expect(screen.getByText(/Not Authorized for DCSA Admin/i)).toBeInTheDocument();
    expect(screen.queryByText(/Secret Dashboard/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign Out/i })).toBeInTheDocument();
  });
});
