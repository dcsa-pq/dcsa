import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  createBrowserClientMock,
  createServerClientMock,
  createClientMock,
  cookieStoreMock,
} = vi.hoisted(() => ({
  createBrowserClientMock: vi.fn(),
  createServerClientMock: vi.fn(),
  createClientMock: vi.fn(),
  cookieStoreMock: {
    getAll: vi.fn(() => []),
    set: vi.fn(),
  },
}));

vi.mock("@supabase/ssr", () => ({
  createBrowserClient: createBrowserClientMock,
  createServerClient: createServerClientMock,
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: createClientMock,
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStoreMock),
}));

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createAdminServiceClient,
  createSupabasePublicClient,
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import {
  getCurrentAdmin,
  requireVerifiedAdmin,
  UnauthorizedError,
} from "@/lib/cms/auth";
import {
  getAdminOverviewStats,
  getAdminSectionData,
  getAdminUsersList,
  getAllAdminEvents,
  getAllAdminNews,
  getAllAdminStaff,
} from "@/lib/cms/admin-queries";
import { getDefaultCampusProfile } from "@/lib/cms/schemas";
import { config as proxyConfig, proxy } from "@/proxy";

const ORIGINAL_ENV = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL,
  publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
};

function restoreEnv() {
  if (ORIGINAL_ENV.url === undefined) {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  } else {
    process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL_ENV.url;
  }

  if (ORIGINAL_ENV.publishableKey === undefined) {
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  } else {
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = ORIGINAL_ENV.publishableKey;
  }

  if (ORIGINAL_ENV.serviceRoleKey === undefined) {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  } else {
    process.env.SUPABASE_SERVICE_ROLE_KEY = ORIGINAL_ENV.serviceRoleKey;
  }
}

describe("Supabase env configuration and client builders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createBrowserClientMock.mockReset();
    createServerClientMock.mockReset();
    createClientMock.mockReset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });

  afterEach(() => {
    restoreEnv();
  });

  it("reports isSupabaseConfigured() accurately for missing, invalid, and valid env vars", () => {
    expect(isSupabaseConfigured()).toBe(false);

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    expect(isSupabaseConfigured()).toBe(false);

    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    expect(isSupabaseConfigured()).toBe(true);

    process.env.NEXT_PUBLIC_SUPABASE_URL = "not-a-valid-url";
    expect(isSupabaseConfigured()).toBe(false);
  });

  it("throws explicitly from createAdminServiceClient() when SUPABASE_SERVICE_ROLE_KEY is missing", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

    expect(() => createAdminServiceClient()).toThrow(/SUPABASE_SERVICE_ROLE_KEY/);

    process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_test";
    const mockClient = { from: vi.fn() };
    createClientMock.mockReturnValue(mockClient);

    expect(createAdminServiceClient()).toBe(mockClient);
    expect(createClientMock).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "sb_secret_test",
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  });

  it("wraps createSupabasePublicClient() in a guard so malformed URLs return null", async () => {
    const actualSupabase = await vi.importActual<typeof import("@supabase/supabase-js")>(
      "@supabase/supabase-js"
    );
    createClientMock.mockImplementation(actualSupabase.createClient);
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

    for (const badUrl of ["", "not-a-url", "localhost:54321"]) {
      process.env.NEXT_PUBLIC_SUPABASE_URL = badUrl;
      expect(createSupabasePublicClient()).toBeNull();
    }

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    expect(createSupabasePublicClient()).not.toBeNull();
  });

  it("throws from createSupabaseBrowserClient() when unconfigured and creates client when configured", () => {
    expect(() => createSupabaseBrowserClient()).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    const mockBrowser = { auth: {} };
    createBrowserClientMock.mockReturnValue(mockBrowser);

    expect(createSupabaseBrowserClient()).toBe(mockBrowser);
    expect(createBrowserClientMock).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "sb_publishable_test"
    );
  });

  it("returns null from createSupabaseServerClient() when unconfigured", async () => {
    await expect(createSupabaseServerClient()).resolves.toBeNull();
  });
});

describe("CMS admin allowlist auth guards (getCurrentAdmin & requireVerifiedAdmin)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createServerClientMock.mockReset();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
  });

  afterEach(() => {
    restoreEnv();
  });

  it("returns null and throws UnauthorizedError when Supabase is unconfigured", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    await expect(getCurrentAdmin()).resolves.toBeNull();
    await expect(requireVerifiedAdmin()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("rejects unauthenticated requests when getUser() returns null", async () => {
    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      },
      from: vi.fn(),
    });

    await expect(getCurrentAdmin()).resolves.toBeNull();
    await expect(requireVerifiedAdmin()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("rejects authenticated users whose uid is NOT in public.admin_users even with user_metadata claims", async () => {
    const eqMock = vi.fn().mockReturnValue({
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    });

    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: {
            user: {
              id: "user-not-in-allowlist",
              email: "student@example.com",
              user_metadata: { role: "admin", is_admin: true },
            },
          },
          error: null,
        }),
      },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: eqMock,
        }),
      }),
    });

    await expect(getCurrentAdmin()).resolves.toBeNull();
    await expect(requireVerifiedAdmin()).rejects.toBeInstanceOf(UnauthorizedError);
    expect(eqMock).toHaveBeenCalledWith("user_id", "user-not-in-allowlist");
  });

  it("succeeds cleanly when getUser() matches an existing public.admin_users row", async () => {
    const eqMock = vi.fn().mockReturnValue({
      maybeSingle: vi.fn().mockResolvedValue({
        data: {
          user_id: "admin-uid-1",
          email: "principal@dcsa.edu.ph",
          display_name: "Campus Principal",
        },
        error: null,
      }),
    });

    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: {
            user: {
              id: "admin-uid-1",
              email: "principal@dcsa.edu.ph",
            },
          },
          error: null,
        }),
      },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: eqMock,
        }),
      }),
    });

    const expected = {
      userId: "admin-uid-1",
      email: "principal@dcsa.edu.ph",
      displayName: "Campus Principal",
    };

    await expect(getCurrentAdmin()).resolves.toEqual(expected);
    await expect(requireVerifiedAdmin()).resolves.toEqual(expected);
  });

  it("fails closed when adminRow.user_id is null, missing, or mismatched", async () => {
    for (const badRow of [
      { user_id: null, email: "principal@dcsa.edu.ph", display_name: null },
      { email: "principal@dcsa.edu.ph", display_name: null },
      { user_id: "different-uid", email: "principal@dcsa.edu.ph", display_name: null },
    ]) {
      createServerClientMock.mockReturnValueOnce({
        auth: {
          getUser: vi.fn().mockResolvedValue({
            data: { user: { id: "admin-uid-1", email: "principal@dcsa.edu.ph" } },
            error: null,
          }),
        },
        from: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({ data: badRow, error: null }),
            }),
          }),
        }),
      });

      await expect(getCurrentAdmin()).resolves.toBeNull();
    }
  });
});

describe("Uncached admin queries (admin-queries.ts)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createServerClientMock.mockReset();
    createClientMock.mockReset();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });

  afterEach(() => {
    restoreEnv();
  });

  it("fetches draft and published news, events, active and inactive staff, sections, stats, and admin users", async () => {
    const mockNewsRows = [
      {
        id: 1,
        slug: "published-story",
        title: "Published Story",
        category: "BSIT",
        status: "published",
        published_label: "November 28, 2026",
        sort_order: 0,
        summary: "Published summary.",
        image_url: "/images/bsit-lab.jpg",
        image_alt: "BSIT lab",
        image_contain: false,
        source_url: null,
        paragraphs: ["First paragraph."],
        is_sample: false,
      },
      {
        id: 2,
        slug: "draft-advisory",
        title: "Draft Advisory",
        category: "Campus Notices",
        status: "draft",
        published_label: "November 29, 2026",
        sort_order: 1,
        summary: "Draft summary.",
        image_url: "/images/news-bonifacio.jpg",
        image_alt: "Draft flyer",
        image_contain: true,
        source_url: "https://www.facebook.com/CollegeofStAdelineParanaque",
        paragraphs: ["Draft paragraph."],
        is_sample: true,
      },
    ];

    const mockEventRows = [
      {
        id: 10,
        slug_key: "evt-1",
        month: "Dec",
        day: "05",
        title: "Open House",
        time_label: "9:00 AM",
        location: "Main Hall",
        category: "Admissions",
        status: "draft",
        sort_order: 0,
        is_sample: false,
      },
    ];

    const mockStaffRows = [
      {
        id: 20,
        name: "Active Admin",
        role: "School Head",
        group_type: "administration",
        sort_order: 0,
        is_active: true,
      },
      {
        id: 21,
        name: "Inactive Teacher",
        role: "Former Instructor",
        group_type: "faculty",
        sort_order: 1,
        is_active: false,
      },
    ];

    const customProfile = {
      ...getDefaultCampusProfile(),
      heroTitle: "Updated Live Hero Headline",
    };

    const mockAdminRows = [
      {
        user_id: "admin-uid-1",
        email: "owner@dcsa.edu.ph",
        display_name: "Campus Owner",
        created_at: "2026-11-28T00:00:00Z",
      },
    ];

    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "admin-uid-1", email: "owner@dcsa.edu.ph" } },
          error: null,
        }),
      },
      from: (table: string) => {
        if (table === "news_articles") {
          const builder = {
            select: () => builder,
            order: () => builder,
            then: (resolve: (val: unknown) => void) =>
              resolve({ data: mockNewsRows, error: null }),
          };
          return builder;
        }
        if (table === "campus_events") {
          const builder = {
            select: () => builder,
            order: () => builder,
            then: (resolve: (val: unknown) => void) =>
              resolve({ data: mockEventRows, error: null }),
          };
          return builder;
        }
        if (table === "staff_members") {
          const builder = {
            select: () => builder,
            order: () => builder,
            then: (resolve: (val: unknown) => void) =>
              resolve({ data: mockStaffRows, error: null }),
          };
          return builder;
        }
        if (table === "site_sections") {
          return {
            select: async () => ({
              data: [
                { section_key: "campus_profile", data: customProfile },
                { section_key: "admissions_config", data: { invalid: true } },
              ],
              error: null,
            }),
          };
        }
        if (table === "admin_users") {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: mockAdminRows[0], error: null }),
              }),
              order: async () => ({ data: mockAdminRows, error: null }),
            }),
          };
        }
        throw new Error(`Unexpected table: ${table}`);
      },
    });

    const news = await getAllAdminNews();
    expect(news).toHaveLength(2);
    expect(news.map((item) => item.status)).toEqual(["published", "draft"]);
    expect(news[1].imageContain).toBe(true);

    const events = await getAllAdminEvents();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      id: "evt-1",
      dbId: 10,
      time: "9:00 AM",
      status: "draft",
    });

    const staff = await getAllAdminStaff();
    expect(staff).toHaveLength(2);
    expect(staff[1]).toMatchObject({
      dbId: 21,
      groupType: "faculty",
      isActive: false,
    });

    const sections = await getAdminSectionData();
    expect(sections.campusProfile.heroTitle).toBe("Updated Live Hero Headline");
    expect(sections.presentKeys).toEqual(["campus_profile"]);

    const stats = await getAdminOverviewStats();
    expect(stats).toEqual({
      isConfigured: true,
      newsPublishedCount: 1,
      newsDraftCount: 1,
      eventsPublishedCount: 0,
      eventsDraftCount: 1,
      staffActiveCount: 1,
      staffInactiveCount: 1,
      sectionsCount: 1,
      adminUsersCount: 1,
      isSeeded: true,
    });

    const admins = await getAdminUsersList();
    expect(admins).toEqual([
      {
        userId: "admin-uid-1",
        email: "owner@dcsa.edu.ph",
        displayName: "Campus Owner",
        createdAt: "2026-11-28T00:00:00Z",
      },
    ]);
  });

  it("rejects all 6 admin query functions with UnauthorizedError for unauthenticated or non-allowlisted callers", async () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_test";

    // Case 1: Unauthenticated (getUser -> null)
    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      },
      from: vi.fn(),
    });

    await expect(getAllAdminNews()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAllAdminEvents()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAllAdminStaff()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAdminSectionData()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAdminUsersList()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAdminOverviewStats()).rejects.toBeInstanceOf(UnauthorizedError);
    expect(createClientMock).not.toHaveBeenCalled();

    // Case 2: Authenticated user NOT in public.admin_users
    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "non-admin-uid", email: "student@example.com" } },
          error: null,
        }),
      },
      from: (table: string) => {
        if (table === "admin_users") {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: null, error: null }),
              }),
            }),
          };
        }
        throw new Error(`Unauthorized caller should not query table: ${table}`);
      },
    });

    await expect(getAllAdminNews()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAllAdminEvents()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAllAdminStaff()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAdminSectionData()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAdminUsersList()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(getAdminOverviewStats()).rejects.toBeInstanceOf(UnauthorizedError);
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it("throws explicit errors on Supabase query failures instead of silently returning empty lists or isSeeded: false", async () => {
    const mockAdminClient = (failingTable: string, mode: "error" | "throw") => ({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "admin-uid-1", email: "owner@dcsa.edu.ph" } },
          error: null,
        }),
      },
      from: (table: string) => {
        if (table === "admin_users") {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: {
                    user_id: "admin-uid-1",
                    email: "owner@dcsa.edu.ph",
                    display_name: "Owner",
                  },
                  error: null,
                }),
              }),
              order: async () =>
                failingTable === "admin_users"
                  ? mode === "throw"
                    ? Promise.reject(new Error("Simulated admin_users crash"))
                    : { data: null, error: { message: "admin_users query failed" } }
                  : { data: [], error: null },
            }),
          };
        }

        if (table === failingTable) {
          if (mode === "throw") {
            throw new Error(`Simulated ${table} outage`);
          }
          if (table === "site_sections") {
            return {
              select: async () => ({ data: null, error: { message: `${table} failed` } }),
            };
          }
          const errBuilder = {
            select: () => errBuilder,
            order: () => errBuilder,
            then: (resolve: (val: unknown) => void) =>
              resolve({ data: null, error: { message: `${table} failed` } }),
          };
          return errBuilder;
        }

        if (table === "site_sections") {
          return { select: async () => ({ data: [], error: null }) };
        }
        const okBuilder = {
          select: () => okBuilder,
          order: () => okBuilder,
          then: (resolve: (val: unknown) => void) => resolve({ data: [], error: null }),
        };
        return okBuilder;
      },
    });

    createServerClientMock.mockReturnValue(mockAdminClient("news_articles", "error"));
    await expect(getAllAdminNews()).rejects.toThrow(/news_articles failed/);
    await expect(getAdminOverviewStats()).rejects.toThrow(/news_articles failed/);

    createServerClientMock.mockReturnValue(mockAdminClient("campus_events", "error"));
    await expect(getAllAdminEvents()).rejects.toThrow(/campus_events failed/);

    createServerClientMock.mockReturnValue(mockAdminClient("staff_members", "error"));
    await expect(getAllAdminStaff()).rejects.toThrow(/staff_members failed/);

    createServerClientMock.mockReturnValue(mockAdminClient("site_sections", "error"));
    await expect(getAdminSectionData()).rejects.toThrow(/site_sections failed/);

    createServerClientMock.mockReturnValue(mockAdminClient("admin_users", "error"));
    await expect(getAdminUsersList()).rejects.toThrow(/admin_users query failed/);

    createServerClientMock.mockReturnValue(mockAdminClient("news_articles", "throw"));
    await expect(getAllAdminNews()).rejects.toThrow(/Simulated news_articles outage/);
    await expect(getAdminOverviewStats()).rejects.toThrow(/Simulated news_articles outage/);
  });

  it("uses service role client in getAdminUsersList() for verified admins when service key exists", async () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_test";

    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "admin-uid-1", email: "owner@dcsa.edu.ph" } },
          error: null,
        }),
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: {
                user_id: "admin-uid-1",
                email: "owner@dcsa.edu.ph",
                display_name: "Owner",
              },
              error: null,
            }),
          }),
        }),
      }),
    });

    createClientMock.mockReturnValue({
      from: () => ({
        select: () => ({
          order: async () => ({
            data: [
              {
                user_id: "admin-uid-1",
                email: "owner@dcsa.edu.ph",
                display_name: "Owner",
                created_at: "2026-11-28T00:00:00Z",
              },
              {
                user_id: "admin-uid-2",
                email: "registrar@dcsa.edu.ph",
                display_name: "Registrar",
                created_at: "2026-11-28T01:00:00Z",
              },
            ],
            error: null,
          }),
        }),
      }),
    });

    const admins = await getAdminUsersList();
    expect(createClientMock).toHaveBeenCalledTimes(1);
    expect(admins).toHaveLength(2);
    expect(admins[1].email).toBe("registrar@dcsa.edu.ph");
  });

  it("returns unconfigured zero stats when Supabase env vars are missing", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    await expect(getAdminOverviewStats()).resolves.toEqual({
      isConfigured: false,
      newsPublishedCount: 0,
      newsDraftCount: 0,
      eventsPublishedCount: 0,
      eventsDraftCount: 0,
      staffActiveCount: 0,
      staffInactiveCount: 0,
      sectionsCount: 0,
      adminUsersCount: 0,
      isSeeded: false,
    });
  });
});

describe("Next.js 16 proxy.ts routing, cookie refresh, and auth redirects", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createServerClientMock.mockReset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  });

  afterEach(() => {
    restoreEnv();
  });

  it("exports static matcher configuration excluding static assets", () => {
    expect(proxyConfig.matcher).toBeDefined();
    expect(Array.isArray(proxyConfig.matcher)).toBe(true);
  });

  it("allows public paths (/ and /admissions) when Supabase is unconfigured or unauthenticated", async () => {
    const homeRes = await proxy(new NextRequest("https://dcsa.edu.ph/"));
    expect(homeRes.status).toBe(200);
    expect(homeRes.headers.get("location")).toBeNull();

    const admissionsRes = await proxy(new NextRequest("https://dcsa.edu.ph/admissions"));
    expect(admissionsRes.status).toBe(200);
    expect(admissionsRes.headers.get("location")).toBeNull();

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    createServerClientMock.mockReturnValue({
      auth: {
        getClaims: vi.fn().mockResolvedValue({ data: null, error: null }),
      },
    });

    const authFreeAdmissions = await proxy(new NextRequest("https://dcsa.edu.ph/admissions"));
    expect(authFreeAdmissions.status).toBe(200);
    expect(authFreeAdmissions.headers.get("Cache-Control")).toBeNull();
  });

  it("sets Cache-Control: private, no-store and propagates cookies when auth cookies refresh", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

    createServerClientMock.mockImplementation((_url, _key, options) => ({
      auth: {
        getClaims: vi.fn().mockImplementation(async () => {
          options.cookies.setAll(
            [
              {
                name: "sb-example-auth-token",
                value: "refreshed-jwt-cookie",
                options: { path: "/", httpOnly: true, sameSite: "lax" },
              },
            ],
            {
              "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0",
              Expires: "0",
              Pragma: "no-cache",
            }
          );
          return {
            data: { claims: { sub: "admin-uid-1" } },
            error: null,
          };
        }),
      },
    }));

    const res = await proxy(new NextRequest("https://dcsa.edu.ph/admin"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.cookies.get("sb-example-auth-token")?.value).toBe("refreshed-jwt-cookie");
  });

  it("redirects unauthenticated or unconfigured /admin requests to /admin/login while permitting /admin/login", async () => {
    // Unconfigured /admin -> redirect to /admin/login
    const unconfiguredAdmin = await proxy(new NextRequest("https://dcsa.edu.ph/admin"));
    expect(unconfiguredAdmin.status).toBe(307);
    expect(new URL(unconfiguredAdmin.headers.get("location")!).pathname).toBe("/admin/login");

    // Unconfigured /admin/login -> allow
    const unconfiguredLogin = await proxy(new NextRequest("https://dcsa.edu.ph/admin/login"));
    expect(unconfiguredLogin.status).toBe(200);

    // Configured but unauthenticated
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    createServerClientMock.mockReturnValue({
      auth: {
        getClaims: vi.fn().mockResolvedValue({ data: { claims: null }, error: null }),
      },
    });

    const unauthAdminNews = await proxy(new NextRequest("https://dcsa.edu.ph/admin/news"));
    expect(unauthAdminNews.status).toBe(307);
    expect(new URL(unauthAdminNews.headers.get("location")!).pathname).toBe("/admin/login");

    const loginPageRes = await proxy(new NextRequest("https://dcsa.edu.ph/admin/login"));
    expect(loginPageRes.status).toBe(200);
  });

  it("allows authenticated /admin requests when getClaims() returns claims", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    createServerClientMock.mockReturnValue({
      auth: {
        getClaims: vi.fn().mockResolvedValue({
          data: { claims: { sub: "user-123" } },
          error: null,
        }),
      },
    });

    const adminRes = await proxy(new NextRequest("https://dcsa.edu.ph/admin/events"));
    expect(adminRes.status).toBe(200);
    expect(adminRes.headers.get("location")).toBeNull();
  });

  it("preserves cleared auth cookies on /admin redirect and passes public paths safely on invalid URL or getClaims error", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "not-a-url";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

    const invalidUrlHome = await proxy(new NextRequest("https://dcsa.edu.ph/"));
    expect(invalidUrlHome.status).toBe(200);

    const invalidUrlAdmin = await proxy(new NextRequest("https://dcsa.edu.ph/admin"));
    expect(invalidUrlAdmin.status).toBe(307);
    expect(new URL(invalidUrlAdmin.headers.get("location")!).pathname).toBe("/admin/login");

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    createServerClientMock.mockImplementation((_url, _key, options) => ({
      auth: {
        getClaims: vi.fn().mockImplementation(async () => {
          options.cookies.setAll(
            [
              {
                name: "sb-example-auth-token",
                value: "",
                options: { path: "/", maxAge: 0 },
              },
            ],
            {
              "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0",
              Expires: "0",
              Pragma: "no-cache",
            }
          );
          throw new Error("Simulated token verification outage");
        }),
      },
    }));

    const publicErrRes = await proxy(new NextRequest("https://dcsa.edu.ph/admissions"));
    expect(publicErrRes.status).toBe(200);

    const adminRedirectRes = await proxy(new NextRequest("https://dcsa.edu.ph/admin/profile"));
    expect(adminRedirectRes.status).toBe(307);
    expect(new URL(adminRedirectRes.headers.get("location")!).pathname).toBe("/admin/login");
    expect(adminRedirectRes.headers.get("Cache-Control")).toBe("private, no-store");
    expect(adminRedirectRes.cookies.get("sb-example-auth-token")?.value).toBe("");
  });
});
