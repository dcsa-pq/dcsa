"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldAlert, Trash2, UserPlus } from "lucide-react";
import {
  changeOwnPasswordAction,
  createAdminAccountAction,
  resetAdminPasswordAction,
  revokeAdminAccessAction,
} from "@/app/admin/actions/accounts";
import { FormField, INPUT_CLASS, StatusBanner } from "@/components/admin/AdminFormPrimitives";
import type { AdminUserRecord } from "@/lib/cms/admin-queries";

export function AccountsManager({
  initialAdmins,
  currentAdminUserId,
  currentAdminEmail,
}: {
  initialAdmins: AdminUserRecord[];
  currentAdminUserId: string;
  currentAdminEmail: string;
}) {
  const router = useRouter();
  const [newEmail, setNewEmail] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [ownPassword, setOwnPassword] = useState("");
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await createAdminAccountAction({
        email: newEmail,
        password: newPassword,
        displayName: newDisplayName,
      });
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to create account." });
      } else {
        setFeedback({
          kind: "success",
          message: `Created admin account for ${newEmail}. Share their initial password securely.`,
        });
        setNewEmail("");
        setNewDisplayName("");
        setNewPassword("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await changeOwnPasswordAction(ownPassword);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Password update failed." });
      } else {
        setFeedback({ kind: "success", message: "Your password has been updated." });
        setOwnPassword("");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetColleague = async (targetUserId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await resetAdminPasswordAction(targetUserId, resetPasswordValue);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to reset password." });
      } else {
        setFeedback({ kind: "success", message: "Temporary password updated for colleague." });
        setResetTargetId(null);
        setResetPasswordValue("");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async (admin: AdminUserRecord) => {
    if (!window.confirm(`Revoke admin access for ${admin.email}?`)) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await revokeAdminAccessAction(admin.userId);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to revoke access." });
      } else {
        setFeedback({ kind: "success", message: `Revoked access for ${admin.email}.` });
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.message} />}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Create Staff Admin (Zero-SMTP) */}
        <form onSubmit={handleCreateAdmin} className="space-y-4 border border-border-hairline bg-surface-white p-6">
          <h2 className="flex items-center gap-2 border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
            Add Staff Admin Account
          </h2>
          <p className="text-[13px] text-text-secondary">
            Zero-SMTP mode: accounts are immediately confirmed without waiting for email delivery. Share the initial password directly with your colleague.
          </p>
          <FormField label="Staff Email" required>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="registrar@dcsaparanaque.edu.ph"
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Display Name (Optional)">
            <input
              type="text"
              value={newDisplayName}
              onChange={(e) => setNewDisplayName(e.target.value)}
              placeholder="e.g. Registrar Office"
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Initial Temporary Password (min. 8 characters)" required>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
          <button
            type="submit"
            disabled={busy}
            className="border border-brand-maroon bg-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark disabled:opacity-60"
          >
            Create Admin Account
          </button>
        </form>

        {/* Change Own Password */}
        <form onSubmit={handleChangeOwnPassword} className="space-y-4 border border-border-hairline bg-surface-white p-6">
          <h2 className="flex items-center gap-2 border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-blue">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
            Change My Password ({currentAdminEmail})
          </h2>
          <FormField label="New Password (min. 8 characters)" required>
            <input
              type="password"
              required
              minLength={8}
              value={ownPassword}
              onChange={(e) => setOwnPassword(e.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
          <button
            type="submit"
            disabled={busy}
            className="border border-brand-blue bg-brand-blue px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-blue-dark disabled:opacity-60"
          >
            Update My Password
          </button>
        </form>
      </div>

      {/* Authorized Admins Allowlist */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="flex items-center gap-2 border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-text-primary">
          <ShieldAlert className="h-5 w-5 text-brand-maroon" aria-hidden="true" />
          Allowlisted Campus Admins ({initialAdmins.length})
        </h2>

        <div className="space-y-3">
          {initialAdmins.map((admin) => {
            const isSelf = admin.userId === currentAdminUserId;
            return (
              <div
                key={admin.userId}
                className="flex flex-col justify-between gap-3 border border-border-hairline bg-surface-stone p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-text-primary">
                    {admin.email}
                    {isSelf && (
                      <span className="ml-2 border border-brand-blue px-2 py-0.5 text-[11px] uppercase text-brand-blue">
                        You
                      </span>
                    )}
                  </p>
                  {admin.displayName && (
                    <p className="text-[13px] text-text-secondary">{admin.displayName}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isSelf && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setResetTargetId(resetTargetId === admin.userId ? null : admin.userId);
                          setResetPasswordValue("");
                        }}
                        className="border border-brand-blue bg-surface-white px-3 py-1.5 text-[12px] font-semibold uppercase text-brand-blue"
                      >
                        Set Password
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRevoke(admin)}
                        aria-label={`Revoke ${admin.email}`}
                        className="inline-flex items-center gap-1 border border-border-hairline bg-surface-white px-3 py-1.5 text-[12px] font-semibold uppercase text-brand-maroon"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Revoke
                      </button>
                    </>
                  )}
                </div>

                {resetTargetId === admin.userId && (
                  <div className="flex w-full items-center gap-2 border-t border-border-hairline pt-3">
                    <input
                      type="password"
                      minLength={8}
                      value={resetPasswordValue}
                      onChange={(e) => setResetPasswordValue(e.target.value)}
                      placeholder="New temporary password (min 8 chars)"
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleResetColleague(admin.userId)}
                      className="shrink-0 border border-brand-maroon bg-brand-maroon px-4 py-2 text-[12px] font-semibold uppercase text-text-inverse"
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
