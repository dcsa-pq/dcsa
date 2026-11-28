import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/cms/auth";
import { getDefaultCampusLifeConfig } from "@/lib/cms/schemas";

const {
  requireVerifiedAdminMock,
  createSupabaseServerClientMock,
  createAdminServiceClientMock,
  revalidateCmsContentMock,
} = vi.hoisted(() => ({
  requireVerifiedAdminMock: vi.fn(),
  createSupabaseServerClientMock: vi.fn(),
  createAdminServiceClientMock: vi.fn(),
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
  createAdminServiceClient: createAdminServiceClientMock,
}));

vi.mock("@/lib/cms/revalidate", () => ({
  revalidateCmsContent: revalidateCmsContentMock,
}));

import { saveCampusLifeConfigAction } from "@/app/admin/actions/sections";
import {
  deleteStaffMemberAction,
  moveStaffOrderAction,
  saveStaffMemberAction,
} from "@/app/admin/actions/leadership";
import {
  changeOwnPasswordAction,
  createAdminAccountAction,
  resetAdminPasswordAction,
  revokeAdminAccessAction,
} from "@/app/admin/actions/accounts";

describe("Campus Life & Leadership Admin Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireVerifiedAdminMock.mockResolvedValue({
      userId: "admin-self",
      email: "owner@dcsa.edu.ph",
      displayName: "Campus Owner",
    });
  });

  it("saves validated 5-frame CampusLifeConfigPayload and revalidates /campus-life and /admissions", async () => {
    const upsertMock = vi.fn().mockResolvedValue({ error: null });
    createSupabaseServerClientMock.mockResolvedValueOnce({
      from: (table: string) => {
        expect(table).toBe("site_sections");
        return { upsert: upsertMock };
      },
    });

    const config = getDefaultCampusLifeConfig();
    expect(config.campusLifeStrip).toHaveLength(5);

    const res = await saveCampusLifeConfigAction(config);
    expect(res).toEqual({ ok: true });
    expect(upsertMock).toHaveBeenCalledWith(
      expect.objectContaining({ section_key: "campus_life_config" }),
      { onConflict: "section_key" }
    );
    expect(revalidateCmsContentMock).toHaveBeenCalledWith(
      ["cms:campus_life_config"],
      expect.arrayContaining(["/campus-life", "/admissions"])
    );
  });

  it("saves, reorders, and deletes staff members with cms:staff revalidation", async () => {
    const singleMock = vi.fn().mockResolvedValue({ data: { id: 15 }, error: null });
    const insertMock = vi.fn().mockReturnValue({ select: () => ({ single: singleMock }) });
    const updateCalls: Array<{ id: number; sort_order: number }> = [];
    const deleteEqMock = vi.fn().mockResolvedValue({ error: null });

    createSupabaseServerClientMock.mockResolvedValue({
      from: (table: string) => {
        expect(table).toBe("staff_members");
        return {
          insert: insertMock,
          update: (payload: { sort_order: number }) => ({
            eq: async (_col: string, id: number) => {
              updateCalls.push({ id, sort_order: payload.sort_order });
              return { error: null };
            },
          }),
          delete: () => ({ eq: deleteEqMock }),
        };
      },
    });

    const created = await saveStaffMemberAction({
      name: "New Faculty Member, LPT",
      role: "Senior High School",
      groupType: "faculty",
      sortOrder: 8,
      isActive: true,
    });
    expect(created).toEqual({ ok: true, dbId: 15 });

    const reordered = await moveStaffOrderAction([
      { dbId: 15, sortOrder: 0 },
      { dbId: 14, sortOrder: 1 },
    ]);
    expect(reordered.ok).toBe(true);
    expect(updateCalls).toEqual([
      { id: 15, sort_order: 0 },
      { id: 14, sort_order: 1 },
    ]);

    const removed = await deleteStaffMemberAction(15);
    expect(removed.ok).toBe(true);
    expect(deleteEqMock).toHaveBeenCalledWith("id", 15);
    expect(revalidateCmsContentMock).toHaveBeenCalledWith(["cms:staff"], ["/about"]);
  });
});

describe("Zero-SMTP Admin Accounts & Password Actions", () => {
  const SELF_ADMIN_ID = "11111111-1111-4111-8111-111111111111";
  const OTHER_ADMIN_ID = "22222222-2222-4222-8222-222222222222";
  const NEW_ADMIN_ID = "33333333-3333-4333-8333-333333333333";

  beforeEach(() => {
    vi.clearAllMocks();
    requireVerifiedAdminMock.mockResolvedValue({
      userId: SELF_ADMIN_ID,
      email: "owner@dcsa.edu.ph",
      displayName: "Campus Owner",
    });
  });

  it("rejects unauthorized callers before touching createAdminServiceClient", async () => {
    requireVerifiedAdminMock.mockRejectedValueOnce(new UnauthorizedError());

    const res = await createAdminAccountAction({
      email: "staff@dcsa.edu.ph",
      password: "StrongPassword123!",
      displayName: "Registrar Staff",
    });

    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/Unauthorized/i);
    expect(createAdminServiceClientMock).not.toHaveBeenCalled();
  });

  it("validates email/password length, creates auto-confirmed admin user + allowlist row, rolls back on upsert failure, and re-enables orphan Auth accounts", async () => {
    const bad = await createAdminAccountAction({
      email: "not-an-email",
      password: "123",
      displayName: "Bad",
    });
    expect(bad.ok).toBe(false);
    expect(createAdminServiceClientMock).not.toHaveBeenCalled();

    const createUserMock = vi.fn().mockResolvedValue({
      data: { user: { id: NEW_ADMIN_ID, email: "staff@dcsa.edu.ph" } },
      error: null,
    });
    const deleteUserMock = vi.fn().mockResolvedValue({ data: { user: null }, error: null });
    const upsertMock = vi.fn().mockResolvedValue({ error: null });

    createAdminServiceClientMock.mockReturnValueOnce({
      auth: { admin: { createUser: createUserMock, deleteUser: deleteUserMock } },
      from: (table: string) => {
        expect(table).toBe("admin_users");
        return { upsert: upsertMock };
      },
    });

    const ok = await createAdminAccountAction({
      email: "staff@dcsa.edu.ph",
      password: "CampusPassword2026!",
      displayName: "Registrar Staff",
    });

    expect(ok.ok).toBe(true);
    expect(createUserMock).toHaveBeenCalledWith({
      email: "staff@dcsa.edu.ph",
      password: "CampusPassword2026!",
      email_confirm: true,
    });
    expect(upsertMock).toHaveBeenCalledWith(
      {
        user_id: NEW_ADMIN_ID,
        email: "staff@dcsa.edu.ph",
        display_name: "Registrar Staff",
      },
      { onConflict: "user_id" }
    );

    // Upsert failure rolls back Auth user creation so no orphan remains
    createAdminServiceClientMock.mockReturnValueOnce({
      auth: {
        admin: {
          createUser: vi.fn().mockResolvedValue({
            data: { user: { id: NEW_ADMIN_ID, email: "rollback@dcsa.edu.ph" } },
            error: null,
          }),
          deleteUser: deleteUserMock,
        },
      },
      from: () => ({
        upsert: vi.fn().mockResolvedValue({ error: { message: "db write rejected" } }),
      }),
    });

    const rolledBack = await createAdminAccountAction({
      email: "rollback@dcsa.edu.ph",
      password: "CampusPassword2026!",
    });
    expect(rolledBack.ok).toBe(false);
    expect(deleteUserMock).toHaveBeenCalledWith(NEW_ADMIN_ID);

    // Previously un-allowlisted Auth email can be re-provisioned cleanly
    const updateByIdMock = vi.fn().mockResolvedValue({ error: null });
    const repromoteUpsertMock = vi.fn().mockResolvedValue({ error: null });
    createAdminServiceClientMock.mockReturnValueOnce({
      auth: {
        admin: {
          createUser: vi.fn().mockResolvedValue({
            data: { user: null },
            error: { message: "User already registered" },
          }),
          listUsers: vi.fn().mockResolvedValue({
            data: { users: [{ id: OTHER_ADMIN_ID, email: "revoked@dcsa.edu.ph" }] },
            error: null,
          }),
          updateUserById: updateByIdMock,
        },
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
        upsert: repromoteUpsertMock,
      }),
    });

    const reprovisioned = await createAdminAccountAction({
      email: "revoked@dcsa.edu.ph",
      password: "ReprovisionPass2026!",
      displayName: "Returning Staff",
    });
    expect(reprovisioned.ok).toBe(true);
    expect(updateByIdMock).toHaveBeenCalledWith(OTHER_ADMIN_ID, {
      password: "ReprovisionPass2026!",
      email_confirm: true,
    });
    expect(repromoteUpsertMock).toHaveBeenCalledWith(
      {
        user_id: OTHER_ADMIN_ID,
        email: "revoked@dcsa.edu.ph",
        display_name: "Returning Staff",
      },
      { onConflict: "user_id" }
    );
  });

  it("blocks self-revocation regardless of UUID case/whitespace, validates UUIDs, and deletes both allowlist + Auth user for colleagues", async () => {
    const selfRevoke = await revokeAdminAccessAction(SELF_ADMIN_ID);
    expect(selfRevoke).toEqual({
      ok: false,
      error: "Cannot remove your own admin access.",
    });

    const selfRevokeUpperWhitespace = await revokeAdminAccessAction(
      `  ${SELF_ADMIN_ID.toUpperCase()}  `
    );
    expect(selfRevokeUpperWhitespace).toEqual({
      ok: false,
      error: "Cannot remove your own admin access.",
    });

    const badUuidRevoke = await revokeAdminAccessAction("not-a-valid-uuid");
    expect(badUuidRevoke.ok).toBe(false);
    expect(createAdminServiceClientMock).not.toHaveBeenCalled();

    const deleteEqMock = vi.fn().mockResolvedValue({ error: null });
    const deleteUserMock = vi.fn().mockResolvedValue({ data: { user: null }, error: null });
    createAdminServiceClientMock.mockReturnValueOnce({
      auth: { admin: { deleteUser: deleteUserMock } },
      from: (table: string) => {
        expect(table).toBe("admin_users");
        return { delete: () => ({ eq: deleteEqMock }) };
      },
    });

    const otherRevoke = await revokeAdminAccessAction(OTHER_ADMIN_ID);
    expect(otherRevoke.ok).toBe(true);
    expect(deleteEqMock).toHaveBeenCalledWith("user_id", OTHER_ADMIN_ID);
    expect(deleteUserMock).toHaveBeenCalledWith(OTHER_ADMIN_ID);
  });

  it("validates UUIDs and supports resetting another admin password via updateUserById and changing own password via updateUser", async () => {
    const badReset = await resetAdminPasswordAction("not-a-uuid", "NewTempPass2026!");
    expect(badReset.ok).toBe(false);
    expect(createAdminServiceClientMock).not.toHaveBeenCalled();

    const updateByIdMock = vi.fn().mockResolvedValue({ error: null });
    createAdminServiceClientMock.mockReturnValueOnce({
      auth: { admin: { updateUserById: updateByIdMock } },
    });

    const resetRes = await resetAdminPasswordAction(` ${OTHER_ADMIN_ID.toUpperCase()} `, "NewTempPass2026!");
    expect(resetRes.ok).toBe(true);
    expect(updateByIdMock).toHaveBeenCalledWith(OTHER_ADMIN_ID, {
      password: "NewTempPass2026!",
    });

    const updateUserMock = vi.fn().mockResolvedValue({ error: null });
    createSupabaseServerClientMock.mockResolvedValueOnce({
      auth: { updateUser: updateUserMock },
    });

    const selfPassRes = await changeOwnPasswordAction("MyUpdatedPass2026!");
    expect(selfPassRes.ok).toBe(true);
    expect(updateUserMock).toHaveBeenCalledWith({ password: "MyUpdatedPass2026!" });
  });
});
