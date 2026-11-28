"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import {
  deleteEventAction,
  moveEventOrderAction,
  saveEventAction,
  toggleEventStatusAction,
} from "@/app/admin/actions/events";
import { FormField, INPUT_CLASS, StatusBanner } from "@/components/admin/AdminFormPrimitives";
import { normalizeSlug, type CampusEventRecord } from "@/lib/cms/schemas";

function createEmptyEvent(sortOrder: number): CampusEventRecord {
  return {
    id: "",
    month: "Jun",
    day: "01",
    title: "",
    time: "9:00 AM – 11:30 AM",
    location: "DCSA Parañaque Main Hall",
    category: "All Levels",
    status: "published",
    sortOrder,
    isSample: false,
  };
}

export function EventsManager({ initialEvents }: { initialEvents: CampusEventRecord[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<CampusEventRecord | null>(null);
  const [idTouched, setIdTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const handleTitleChange = (title: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      title,
      id:
        !idTouched && !editing.dbId
          ? `evt-${normalizeSlug(title) || "event"}`
          : editing.id,
    });
  };

  const handleSave = async (targetStatus: "published" | "draft") => {
    if (!editing) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await saveEventAction({ ...editing, status: targetStatus });
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to save event." });
      } else {
        setFeedback({
          kind: "success",
          message:
            targetStatus === "published"
              ? "Event saved and published to campus calendar."
              : "Event saved as draft.",
        });
        setEditing(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= initialEvents.length) return;
    const currentItem = initialEvents[index];
    const swapItem = initialEvents[target];
    if (!currentItem.dbId || !swapItem.dbId) return;

    setBusy(true);
    setFeedback(null);
    try {
      const res = await moveEventOrderAction([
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

  const handleToggle = async (evt: CampusEventRecord) => {
    if (!evt.dbId) return;
    setBusy(true);
    setFeedback(null);
    const nextStatus = evt.status === "published" ? "draft" : "published";
    try {
      const res = await toggleEventStatusAction(evt.dbId, nextStatus);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to change event status." });
      } else {
        setFeedback({ kind: "success", message: `Moved "${evt.title}" to ${nextStatus}.` });
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (evt: CampusEventRecord) => {
    if (!evt.dbId) return;
    if (!window.confirm(`Delete event "${evt.title}"?`)) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await deleteEventAction(evt.dbId);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to delete event." });
      } else {
        setFeedback({ kind: "success", message: `Deleted "${evt.title}".` });
        if (editing?.dbId === evt.dbId) setEditing(null);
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
          First 4 published events appear on the homepage; all published events appear on{" "}
          <code>/news-events#events</code>.
        </p>
        <button
          type="button"
          onClick={() => {
            setEditing(createEmptyEvent(initialEvents.length));
            setIdTouched(false);
            setFeedback(null);
          }}
          className="inline-flex shrink-0 items-center gap-1.5 border border-brand-maroon bg-brand-maroon px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Event
        </button>
      </div>

      {editing && (
        <div className="space-y-4 border border-brand-blue bg-surface-white p-6">
          <div className="flex items-center justify-between border-b border-border-hairline pb-3">
            <h2 className="font-serif text-[22px] font-semibold text-text-primary">
              {editing.dbId ? "Edit Event" : "Add Campus Event"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-border-hairline px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.06em]"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Event Title" required>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Event ID / Slug" required>
              <input
                type="text"
                value={editing.id}
                onChange={(e) => {
                  setIdTouched(true);
                  setEditing({ ...editing, id: e.target.value });
                }}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Month Label (e.g. Jun)" required>
              <input
                type="text"
                value={editing.month}
                onChange={(e) => setEditing({ ...editing, month: e.target.value })}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Day Number (e.g. 12)" required>
              <input
                type="text"
                value={editing.day}
                onChange={(e) => setEditing({ ...editing, day: e.target.value })}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Time Range" required>
              <input
                type="text"
                value={editing.time}
                onChange={(e) => setEditing({ ...editing, time: e.target.value })}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Location / Venue" required>
              <input
                type="text"
                value={editing.location}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Audience / Category" required>
              <input
                type="text"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Sort Order">
              <input
                type="number"
                value={editing.sortOrder}
                onChange={(e) =>
                  setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
                }
                className={INPUT_CLASS}
              />
            </FormField>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-border-hairline pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSave("published")}
              className="border border-brand-maroon bg-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark"
            >
              {busy ? "Saving..." : "Save & Publish"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSave("draft")}
              className="border border-brand-blue bg-surface-white px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue hover:bg-brand-blue hover:text-text-inverse"
            >
              Save as Draft
            </button>
          </div>
        </div>
      )}

      {initialEvents.length === 0 ? (
        <div className="border border-border-hairline bg-surface-white p-8 text-center text-[15px] text-text-secondary">
          No events stored in Supabase yet. Seed initial content from Overview or add a new event.
        </div>
      ) : (
        <div className="space-y-3">
          {initialEvents.map((evt, index) => (
            <article
              key={`${evt.dbId ?? evt.id}`}
              className="flex flex-col justify-between gap-4 border border-border-hairline bg-surface-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 shrink-0 border border-border-hairline bg-surface-stone py-2 text-center">
                  <span className="block text-[11px] font-semibold uppercase text-text-secondary">
                    {evt.month}
                  </span>
                  <span className="block font-serif text-[22px] font-bold leading-none text-brand-maroon">
                    {evt.day}
                  </span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-blue">
                      {evt.category}
                    </span>
                    <span
                      className={`border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${
                        evt.status === "published"
                          ? "border-[#166534] bg-[#F0FDF4] text-[#166534]"
                          : "border-border-hairline bg-surface-stone text-text-secondary"
                      }`}
                    >
                      {evt.status}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-[18px] font-semibold text-text-primary">
                    {evt.title}
                  </h3>
                  <p className="text-[13px] text-text-secondary">
                    {evt.time} • {evt.location}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                {evt.dbId && (
                  <>
                    <button
                      type="button"
                      disabled={busy || index === 0}
                      onClick={() => handleMove(index, -1)}
                      aria-label={`Move ${evt.title} up`}
                      className="border border-border-hairline p-2 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy || index === initialEvents.length - 1}
                      onClick={() => handleMove(index, 1)}
                      aria-label={`Move ${evt.title} down`}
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
                    setEditing({ ...evt });
                    setIdTouched(true);
                    setFeedback(null);
                  }}
                  className="border border-brand-maroon px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-brand-maroon hover:bg-brand-maroon hover:text-text-inverse"
                >
                  Edit
                </button>
                {evt.dbId && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggle(evt)}
                      className="border border-border-hairline px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em]"
                    >
                      {evt.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(evt)}
                      aria-label={`Delete ${evt.title}`}
                      className="border border-border-hairline p-2 text-brand-maroon"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
