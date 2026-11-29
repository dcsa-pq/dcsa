import { createElement, type ComponentType } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  getAllAdminNews: vi.fn().mockRejectedValue(new UnauthorizedError()),
  getAllAdminEvents: vi.fn().mockRejectedValue(new UnauthorizedError()),
  getAdminSectionData: vi.fn().mockRejectedValue(new UnauthorizedError()),
  getAllAdminStaff: vi.fn().mockRejectedValue(new UnauthorizedError()),
  getAdminUsersList: vi.fn().mockRejectedValue(new UnauthorizedError()),
}));

import nextConfig from "../next.config";
import { validateImageUpload } from "@/lib/cms/upload";
import { uploadMediaAction } from "@/app/admin/actions/media";
import { seedCmsAction } from "@/app/admin/actions/seed";
import AdminLoginPage from "@/app/admin/login/page";
import AdminDashboardLayout from "@/app/admin/(dashboard)/layout";
import AdminOverviewPage from "@/app/admin/(dashboard)/page";
import AdminNewsPage from "@/app/admin/(dashboard)/news/page";
import AdminEventsPage from "@/app/admin/(dashboard)/events/page";
import AdminProfilePage from "@/app/admin/(dashboard)/profile/page";
import AdminAdmissionsPage from "@/app/admin/(dashboard)/admissions/page";
import AdminAcademicsPage from "@/app/admin/(dashboard)/academics/page";
import AdminCampusLifePage from "@/app/admin/(dashboard)/campus-life/page";
import AdminLeadershipPage from "@/app/admin/(dashboard)/leadership/page";
import AdminAccountsPage from "@/app/admin/(dashboard)/accounts/page";
import AdminDashboardLoading from "@/app/admin/(dashboard)/loading";
import { ImagePickerField, SaveSectionFooter, StatusBanner } from "@/components/admin/AdminFormPrimitives";
import { AdminShell } from "@/components/admin/AdminShell";
import { LoginForm } from "@/components/admin/LoginForm";
import { loginAction } from "@/app/admin/actions/auth";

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

  it("allows up to 6mb Server Action payloads in next.config.ts for 5 MB campus photo uploads", () => {
    expect(nextConfig.experimental?.serverActions?.bodySizeLimit).toBe("6mb");
  });

  it("returns null cleanly from all dashboard pages when getCurrentAdmin() is null so layout Not Authorized UI renders without 500s", async () => {
    getCurrentAdminMock.mockResolvedValue(null);
    getAdminOverviewStatsMock.mockRejectedValue(new UnauthorizedError());

    await expect(AdminOverviewPage()).resolves.toBeNull();
    await expect(AdminNewsPage()).resolves.toBeNull();
    await expect(AdminEventsPage()).resolves.toBeNull();
    await expect(AdminProfilePage()).resolves.toBeNull();
    await expect(AdminAdmissionsPage()).resolves.toBeNull();
    await expect(AdminAcademicsPage()).resolves.toBeNull();
    await expect(AdminCampusLifePage()).resolves.toBeNull();
    await expect(AdminLeadershipPage()).resolves.toBeNull();
    await expect(AdminAccountsPage()).resolves.toBeNull();
  });

  it("renders accessible admin dashboard skeleton while server data loads", () => {
    const { container } = render(createElement(AdminDashboardLoading));
    expect(container.querySelector('[role="status"][aria-busy="true"]')).toBeInTheDocument();
    expect(container.querySelectorAll(".dcsa-skeleton").length).toBeGreaterThanOrEqual(6);
  });

  it("shows a skeleton preview placeholder in ImagePickerField while a photo upload runs in the background", async () => {
    requireVerifiedAdminMock.mockResolvedValueOnce({
      userId: "admin-1",
      email: "admin@dcsa.edu.ph",
      displayName: null,
    });

    let resolveUpload!: (value: { data: { path: string }; error: null }) => void;
    const uploadPromise = new Promise<{ data: { path: string }; error: null }>((resolve) => {
      resolveUpload = resolve;
    });

    createSupabaseServerClientMock.mockResolvedValueOnce({
      storage: {
        from: () => ({
          upload: () => uploadPromise,
          getPublicUrl: () => ({
            data: { publicUrl: "https://example.supabase.co/storage/v1/object/public/campus-media/cms/done.jpg" },
          }),
        }),
      },
    });

    const onChangeMock = vi.fn();
    const { container } = render(
      createElement(ImagePickerField, {
        label: "Hero Banner",
        value: "",
        onChange: onChangeMock,
      })
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, {
      target: { files: [new File(["jpeg"], "campus.jpg", { type: "image/jpeg" })] },
    });

    expect(await screen.findByText(/Uploading\.\.\./i)).toBeInTheDocument();
    expect(container.querySelector(".dcsa-skeleton")).toBeInTheDocument();

    resolveUpload({ data: { path: "cms/done.jpg" }, error: null });
    await waitFor(() => {
      expect(onChangeMock).toHaveBeenCalledWith(
        "https://example.supabase.co/storage/v1/object/public/campus-media/cms/done.jpg"
      );
    });
  });

  it("keeps the AdminShell desktop sidebar sticky beneath the fixed-height header so it does not scroll off screen", () => {
    const Shell = AdminShell as ComponentType<{ adminEmail: string }>;
    const { container } = render(
      createElement(
        Shell,
        { adminEmail: "admin@dcsa.edu.ph" },
        createElement("div", null, "Long editor content")
      )
    );
    const header = container.querySelector("header");
    const aside = container.querySelector("aside");
    expect(header?.className).toContain("sticky");
    expect(header?.className).toContain("h-16");
    expect(aside?.className).toContain("lg:sticky");
    expect(aside?.className).toContain("lg:top-16");
    expect(aside?.className).toContain("lg:h-[calc(100vh-4rem)]");
    expect(aside?.className).toContain("lg:self-start");
  });

  it("displays a dismissible floating save notice inside AdminShell when StatusBanner reports saved changes", async () => {
    const Shell = AdminShell as ComponentType<{ adminEmail: string }>;
    render(
      createElement(
        Shell,
        { adminEmail: "admin@dcsa.edu.ph" },
        createElement(
          "div",
          null,
          createElement(StatusBanner, {
            kind: "success",
            message: "Campus profile and homepage hero saved live.",
          }),
          createElement(SaveSectionFooter, {
            busy: false,
            idleLabel: "Save Campus Profile Live",
            busyLabel: "Saving...",
            feedback: {
              kind: "success",
              message: "Campus profile and homepage hero saved live.",
            },
          })
        )
      )
    );

    expect(await screen.findByText("Changes Saved")).toBeInTheDocument();
    const dismissBtn = screen.getByRole("button", { name: /Dismiss save notice/i });
    fireEvent.click(dismissBtn);
    expect(screen.queryByText("Changes Saved")).not.toBeInTheDocument();
  });

  it("clears displayed login error when editing inputs and preserves non-credential Supabase error messages", async () => {
    render(createElement(LoginForm, { initialError: "Invalid email or password." }));
    expect(screen.getByText("Invalid email or password.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "UpdatedPass123!" },
    });
    expect(screen.queryByText("Invalid email or password.")).not.toBeInTheDocument();

    createSupabaseServerClientMock.mockResolvedValueOnce({
      auth: {
        signInWithPassword: vi.fn().mockResolvedValue({
          data: { user: null },
          error: { message: "Too many requests", status: 429 },
        }),
      },
    });
    const fd = new FormData();
    fd.set("email", "admin@dcsa.edu.ph");
    fd.set("password", "CorrectPass123!");
    const res = await loginAction({}, fd);
    expect(res.error).toBe("Too many requests");
  });
});
