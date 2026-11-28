import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/cms/auth";

const {
  requireVerifiedAdminMock,
  createSupabaseServerClientMock,
  revalidateCmsContentMock,
} = vi.hoisted(() => ({
  requireVerifiedAdminMock: vi.fn(),
  createSupabaseServerClientMock: vi.fn(),
  revalidateCmsContentMock: vi.fn(),
}));

vi.mock("@/lib/cms/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/cms/auth")>();
  return {
    ...actual,
    requireVerifiedAdmin: requireVerifiedAdminMock,
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: createSupabaseServerClientMock,
}));

vi.mock("@/lib/cms/revalidate", () => ({
  revalidateCmsContent: revalidateCmsContentMock,
}));

import {
  saveNewsAction,
  toggleNewsStatusAction,
  deleteNewsAction,
} from "@/app/admin/actions/news";
import {
  saveEventAction,
  toggleEventStatusAction,
  moveEventOrderAction,
  deleteEventAction,
} from "@/app/admin/actions/events";

describe("News Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireVerifiedAdminMock.mockResolvedValue({
      userId: "admin-1",
      email: "admin@dcsa.edu.ph",
      displayName: null,
    });
  });

  it("rejects unauthorized callers without touching database or cache revalidation", async () => {
    requireVerifiedAdminMock.mockRejectedValueOnce(new UnauthorizedError());

    const result = await saveNewsAction({
      slug: "campus-notice-1",
      title: "Notice",
      category: "Campus Notices",
      status: "published",
      publishedLabel: "November 28, 2026",
      sortOrder: 0,
      summary: "Notice summary",
      image: "/images/news-bonifacio.jpg",
      imageAlt: "Notice flyer",
      paragraphs: ["Paragraph 1"],
    });

    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/Unauthorized/i);
    expect(createSupabaseServerClientMock).not.toHaveBeenCalled();
    expect(revalidateCmsContentMock).not.toHaveBeenCalled();
  });

  it("returns field validation errors for malformed slug or missing summary", async () => {
    const result = await saveNewsAction({
      slug: "Bad Slug!!",
      title: "Valid Title",
      category: "BSIT",
      status: "draft",
      publishedLabel: "Dec 1, 2026",
      sortOrder: 0,
      summary: "   ",
      image: "/images/news-capstone.jpg",
      imageAlt: "Capstone",
      paragraphs: ["Body copy"],
    });

    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/slug|required/i);
    expect(createSupabaseServerClientMock).not.toHaveBeenCalled();
  });

  it("inserts new draft news article with snake_case columns and triggers cms:news revalidation", async () => {
    const insertSingleMock = vi.fn().mockResolvedValue({ data: { id: 42 }, error: null });
    const insertSelectMock = vi.fn().mockReturnValue({ single: insertSingleMock });
    const insertMock = vi.fn().mockReturnValue({ select: insertSelectMock });
    createSupabaseServerClientMock.mockResolvedValueOnce({
      from: (table: string) => {
        expect(table).toBe("news_articles");
        return { insert: insertMock };
      },
    });

    const result = await saveNewsAction({
      slug: "enrollment-schedule-update",
      title: "Enrollment Desk Schedule Update",
      category: "Campus Notices",
      status: "draft",
      publishedLabel: "December 2, 2026",
      sortOrder: 1,
      summary: "Office hours adjusted for holiday week.",
      image: "/images/news-enrollment.jpg",
      imageAlt: "Admissions desk",
      imageContain: true,
      sourceUrl: "https://www.facebook.com/CollegeofStAdelineParanaque",
      isSample: false,
      paragraphs: ["First paragraph.", "Second paragraph."],
    });

    expect(result).toEqual({ ok: true, dbId: 42 });
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: "enrollment-schedule-update",
        status: "draft",
        published_label: "December 2, 2026",
        image_url: "/images/news-enrollment.jpg",
        image_contain: true,
      })
    );
    expect(revalidateCmsContentMock).toHaveBeenCalledWith(
      ["cms:news"],
      ["/news-events", "/news-events/enrollment-schedule-update"]
    );
  });

  it("toggles news status and deletes news item by dbId cleanly", async () => {
    const updateEqMock = vi.fn().mockResolvedValue({ error: null });
    const deleteEqMock = vi.fn().mockResolvedValue({ error: null });
    createSupabaseServerClientMock.mockResolvedValue({
      from: () => ({
        update: (payload: unknown) => {
          expect(payload).toEqual({ status: "published" });
          return { eq: updateEqMock };
        },
        delete: () => ({ eq: deleteEqMock }),
      }),
    });

    const toggled = await toggleNewsStatusAction(10, "published", "sample-slug");
    expect(toggled.ok).toBe(true);
    expect(updateEqMock).toHaveBeenCalledWith("id", 10);

    const deleted = await deleteNewsAction(10, "sample-slug");
    expect(deleted.ok).toBe(true);
    expect(deleteEqMock).toHaveBeenCalledWith("id", 10);
    expect(revalidateCmsContentMock).toHaveBeenCalledTimes(2);
  });
});

describe("Events Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireVerifiedAdminMock.mockResolvedValue({
      userId: "admin-1",
      email: "admin@dcsa.edu.ph",
      displayName: null,
    });
  });

  it("saves valid event mapping slug_key and time_label and revalidates cms:events", async () => {
    const singleMock = vi.fn().mockResolvedValue({ data: { id: 7 }, error: null });
    const insertMock = vi.fn().mockReturnValue({ select: () => ({ single: singleMock }) });
    createSupabaseServerClientMock.mockResolvedValueOnce({
      from: (table: string) => {
        expect(table).toBe("campus_events");
        return { insert: insertMock };
      },
    });

    const result = await saveEventAction({
      id: "evt-shs-orientation",
      month: "Jun",
      day: "15",
      title: "SHS Voucher Briefing",
      time: "9:00 AM – 11:00 AM",
      location: "Parañaque Main Hall",
      category: "Senior High",
      status: "published",
      sortOrder: 0,
      isSample: false,
    });

    expect(result).toEqual({ ok: true, dbId: 7 });
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        slug_key: "evt-shs-orientation",
        time_label: "9:00 AM – 11:00 AM",
        status: "published",
      })
    );
    expect(revalidateCmsContentMock).toHaveBeenCalledWith(["cms:events"], ["/news-events"]);
  });

  it("swaps sort_order cleanly in moveEventOrderAction and supports toggle + delete", async () => {
    const updateCalls: Array<{ id: number; sort_order: number }> = [];
    const eqMock = vi.fn().mockResolvedValue({ error: null });
    createSupabaseServerClientMock.mockResolvedValue({
      from: () => ({
        update: (payload: { sort_order?: number; status?: string }) => ({
          eq: async (col: string, val: number) => {
            if (typeof payload.sort_order === "number") {
              updateCalls.push({ id: val, sort_order: payload.sort_order });
            }
            return { error: null };
          },
        }),
        delete: () => ({ eq: eqMock }),
      }),
    });

    const moved = await moveEventOrderAction([
      { dbId: 1, sortOrder: 1 },
      { dbId: 2, sortOrder: 0 },
    ]);
    expect(moved.ok).toBe(true);
    expect(updateCalls).toEqual([
      { id: 1, sort_order: 1 },
      { id: 2, sort_order: 0 },
    ]);

    const toggled = await toggleEventStatusAction(1, "draft");
    expect(toggled.ok).toBe(true);

    const deleted = await deleteEventAction(1);
    expect(deleted.ok).toBe(true);
  });
});
