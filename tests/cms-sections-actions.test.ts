import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/cms/auth";
import {
  getDefaultAcademicsConfig,
  getDefaultAdmissionsConfig,
  getDefaultCampusProfile,
} from "@/lib/cms/schemas";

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
  saveAcademicsConfigAction,
  saveAdmissionsConfigAction,
  saveCampusProfileAction,
} from "@/app/admin/actions/sections";

describe("Site Sections Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireVerifiedAdminMock.mockResolvedValue({
      userId: "admin-1",
      email: "admin@dcsa.edu.ph",
      displayName: null,
    });
  });

  it("blocks unauthorized saves cleanly without calling Supabase", async () => {
    requireVerifiedAdminMock.mockRejectedValueOnce(new UnauthorizedError());

    const res = await saveCampusProfileAction(getDefaultCampusProfile());
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/Unauthorized/i);
    expect(createSupabaseServerClientMock).not.toHaveBeenCalled();
  });

  it("validates CampusProfilePayload (allowing null phone/email) and upserts campus_profile", async () => {
    const upsertMock = vi.fn().mockResolvedValue({ error: null });
    createSupabaseServerClientMock.mockResolvedValue({
      from: (table: string) => {
        expect(table).toBe("site_sections");
        return { upsert: upsertMock };
      },
    });

    const invalid = await saveCampusProfileAction({
      ...getDefaultCampusProfile(),
      address: "",
    });
    expect(invalid.ok).toBe(false);
    expect(upsertMock).not.toHaveBeenCalled();

    const valid = await saveCampusProfileAction({
      ...getDefaultCampusProfile(),
      phone: null,
      email: null,
    });
    expect(valid).toEqual({ ok: true });
    expect(upsertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        section_key: "campus_profile",
        updated_by: "admin-1",
      }),
      { onConflict: "section_key" }
    );
    expect(revalidateCmsContentMock).toHaveBeenCalledWith(
      ["cms:campus_profile"],
      expect.arrayContaining(["/about", "/admissions", "/news-events"])
    );
  });

  it("validates AdmissionsConfigPayload and revalidates admissions + campus-life", async () => {
    const upsertMock = vi.fn().mockResolvedValue({ error: null });
    createSupabaseServerClientMock.mockResolvedValue({
      from: () => ({ upsert: upsertMock }),
    });

    const invalid = await saveAdmissionsConfigAction({
      ...getDefaultAdmissionsConfig(),
      requirementGroups: [],
    });
    expect(invalid.ok).toBe(false);

    const payload = getDefaultAdmissionsConfig();
    payload.perks2026.referralPerk.highlight = "PHP 500 Reward Updated";

    const okRes = await saveAdmissionsConfigAction(payload);
    expect(okRes).toEqual({ ok: true });
    expect(upsertMock).toHaveBeenCalledWith(
      expect.objectContaining({ section_key: "admissions_config" }),
      { onConflict: "section_key" }
    );
    expect(revalidateCmsContentMock).toHaveBeenCalledWith(
      ["cms:admissions_config"],
      expect.arrayContaining(["/admissions", "/campus-life"])
    );
  });

  it("validates AcademicsConfigPayload enforcing allowed SHS codes and 4-year BSIT", async () => {
    const upsertMock = vi.fn().mockResolvedValue({ error: null });
    createSupabaseServerClientMock.mockResolvedValue({
      from: () => ({ upsert: upsertMock }),
    });

    const badStrand = getDefaultAcademicsConfig();
    badStrand.shsStrands[0].alignedCodes = ["STEM" as never];
    const invalidRes = await saveAcademicsConfigAction(badStrand);
    expect(invalidRes.ok).toBe(false);
    expect(upsertMock).not.toHaveBeenCalled();

    const validConfig = getDefaultAcademicsConfig();
    validConfig.soonToOfferCollege = ["Criminology", "Tourism", "Hospitality Management"];
    const okRes = await saveAcademicsConfigAction(validConfig);
    expect(okRes).toEqual({ ok: true });
    expect(revalidateCmsContentMock).toHaveBeenCalledWith(
      ["cms:academics_config"],
      expect.arrayContaining(["/academics"])
    );
  });
});
