"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import {
  deleteStaffMemberAction,
  moveStaffOrderAction,
  saveStaffMemberAction,
} from "@/app/admin/actions/leadership";
import { FormField, INPUT_CLASS, StatusBanner } from "@/components/admin/AdminFormPrimitives";
import type { StaffMemberRecord } from "@/lib/cms/schemas";

const GROUPS: Array<{ key: StaffMemberRecord["groupType"]; label: string }> = [
  { key: "administration", label: "Campus Administration" },
  { key: "coordinators", label: "Academic Coordinators" },
  { key: "faculty", label: "Basic Education & Senior High School Faculty" },
];

export function LeadershipManager({ initialStaff }: { initialStaff: StaffMemberRecord[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<StaffMemberRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await saveStaffMemberAction(editing);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to save staff member." });
      } else {
        setFeedback({ kind: "success", message: "Directory entry saved live." });
        setEditing(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleMoveInGroup = async (
    groupItems: StaffMemberRecord[],
    index: number,
    delta: -1 | 1
  ) => {
    const target = index + delta;
    if (target < 0 || target >= groupItems.length) return;
    const currentItem = groupItems[index];
    const swapItem = groupItems[target];
    if (!currentItem.dbId || !swapItem.dbId) return;

    setBusy(true);
    setFeedback(null);
    try {
      const res = await moveStaffOrderAction([
        { dbId: currentItem.dbId, sortOrder: target },
        { dbId: swapItem.dbId, sortOrder: index },
      ]);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Reorder failed." });
      } else {
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (member: StaffMemberRecord) => {
    if (!member.dbId) return;
    if (!window.confirm(`Remove "${member.name}" permanently from directory?`)) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await deleteStaffMemberAction(member.dbId);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Delete failed." });
      } else {
        setFeedback({ kind: "success", message: `Removed "${member.name}".` });
        if (editing?.dbId === member.dbId) setEditing(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.message} />}

      <div className="flex items-center justify-between border-b border-border-hairline pb-4">
        <p className="text-[14px] text-text-secondary">
          Updates render immediately on <code>/about#leadership</code> and in site search.
        </p>
        <button
          type="button"
          onClick={() => {
            setEditing({
              name: "",
              role: "",
              groupType: "faculty",
              sortOrder: initialStaff.length,
              isActive: true,
            });
            setFeedback(null);
          }}
          className="inline-flex shrink-0 items-center gap-1.5 border border-brand-maroon bg-brand-maroon px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Staff Member
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="space-y-4 border border-brand-blue bg-surface-white p-6">
          <div className="flex items-center justify-between border-b border-border-hairline pb-3">
            <h2 className="font-serif text-[20px] font-semibold">
              {editing.dbId ? "Edit Directory Entry" : "Add Directory Entry"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-border-hairline px-3 py-1 text-[12px] font-semibold uppercase"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Full Name & Credentials" required>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="e.g. Jane D. Cruz, LPT"
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Role / Department" required>
              <input
                type="text"
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                placeholder="e.g. Senior High School"
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Directory Group" required>
              <select
                value={editing.groupType}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    groupType: e.target.value as StaffMemberRecord["groupType"],
                  })
                }
                className={INPUT_CLASS}
              >
                {GROUPS.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.label}
                  </option>
                ))}
              </select>
            </FormField>

            <div className="flex items-center gap-3 pt-6">
              <input
                id="staff-active"
                type="checkbox"
                checked={editing.isActive}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="h-4 w-4 accent-brand-maroon"
              />
              <label htmlFor="staff-active" className="text-[14px] font-medium">
                Active (visible on public About &amp; Leadership page)
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="border border-brand-maroon bg-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark disabled:opacity-60"
          >
            {busy ? "Saving..." : "Save Staff Entry"}
          </button>
        </form>
      )}

      <div className="space-y-6">
        {GROUPS.map((group) => {
          const items = initialStaff.filter((s) => s.groupType === group.key);
          return (
            <section key={group.key} className="space-y-3">
              <h2 className="border-b border-border-hairline pb-2 text-[14px] font-semibold uppercase tracking-[0.08em] text-brand-maroon">
                {group.label} ({items.length})
              </h2>
              {items.length === 0 ? (
                <p className="text-[14px] text-text-secondary">
                  No staff listed in this group yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {items.map((member, idx) => (
                    <div
                      key={`${member.dbId ?? member.name}-${idx}`}
                      className="flex flex-col justify-between gap-3 border border-border-hairline bg-surface-white p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-[17px] font-semibold text-text-primary">
                            {member.name}
                          </h3>
                          {!member.isActive && (
                            <span className="border border-border-hairline bg-surface-stone px-2 py-0.5 text-[11px] font-semibold uppercase text-text-secondary">
                              Archived
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-text-secondary">{member.role}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {member.dbId && (
                          <>
                            <button
                              type="button"
                              disabled={busy || idx === 0}
                              onClick={() => handleMoveInGroup(items, idx, -1)}
                              aria-label={`Move ${member.name} up`}
                              className="border border-border-hairline p-2 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={busy || idx === items.length - 1}
                              onClick={() => handleMoveInGroup(items, idx, 1)}
                              aria-label={`Move ${member.name} down`}
                              className="border border-border-hairline p-2 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEditing({ ...member });
                            setFeedback(null);
                          }}
                          className="border border-brand-maroon px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-brand-maroon hover:bg-brand-maroon hover:text-text-inverse"
                        >
                          Edit
                        </button>
                        {member.dbId && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(member)}
                            aria-label={`Delete ${member.name}`}
                            className="border border-border-hairline p-2 text-brand-maroon"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
