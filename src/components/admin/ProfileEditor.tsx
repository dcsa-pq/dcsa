"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { saveCampusProfileAction } from "@/app/admin/actions/sections";
import {
  FormField,
  ImagePickerField,
  INPUT_CLASS,
  StatusBanner,
  VideoPickerField,
} from "@/components/admin/AdminFormPrimitives";
import type { CampusProfilePayload } from "@/lib/cms/schemas";

export function ProfileEditor({ initialData }: { initialData: CampusProfilePayload }) {
  const router = useRouter();
  const [data, setData] = useState<CampusProfilePayload>(() => structuredClone(initialData));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await saveCampusProfileAction(data);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to save profile." });
      } else {
        setFeedback({ kind: "success", message: "Campus profile and homepage hero saved live." });
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.message} />}

      {/* Homepage Hero */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Homepage Hero Banner
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Hero Headline" required>
            <input
              type="text"
              value={data.heroTitle}
              onChange={(e) => setData({ ...data, heroTitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Hero Image Alt Text" required>
            <input
              type="text"
              value={data.heroImageAlt}
              onChange={(e) => setData({ ...data, heroImageAlt: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
        <FormField label="Hero Subtitle" required>
          <textarea
            rows={2}
            value={data.heroSubtitle}
            onChange={(e) => setData({ ...data, heroSubtitle: e.target.value })}
            className={INPUT_CLASS}
          />
          <p className="mt-1 text-[12px] text-text-secondary">
            Keep under 15 words so it fits cleanly beneath the centered hero headline without repeating the campus header or street address.
          </p>
        </FormField>
        <VideoPickerField
          label="Hero Background Video"
          value={data.heroVideoUrl}
          posterUrl={data.heroImageUrl}
          onChange={(url) => setData({ ...data, heroVideoUrl: url })}
        />
        <ImagePickerField
          label="Hero Poster Photograph"
          hint="Shown while the video loads, on reduced-motion devices, and whenever the video is turned off."
          value={data.heroImageUrl}
          onChange={(url) => setData({ ...data, heroImageUrl: url })}
        />
      </section>

      {/* Institutional Identity & Contact */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Campus Identity, Contact &amp; Office Hours
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="School Name" required>
            <input
              type="text"
              value={data.name}
              onChange={(e) => setData({ ...data, name: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Short Name" required>
            <input
              type="text"
              value={data.shortName}
              onChange={(e) => setData({ ...data, shortName: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Institution Type" required>
            <input
              type="text"
              value={data.institutionType}
              onChange={(e) => setData({ ...data, institutionType: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Motto" required>
            <input
              type="text"
              value={data.motto}
              onChange={(e) => setData({ ...data, motto: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Campus Address" required>
            <input
              type="text"
              value={data.address}
              onChange={(e) => setData({ ...data, address: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="City / Barangay Line" required>
            <input
              type="text"
              value={data.cityProvince}
              onChange={(e) => setData({ ...data, cityProvince: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Phone Number (Optional — leave blank to omit)">
            <input
              type="text"
              value={data.phone ?? ""}
              onChange={(e) => setData({ ...data, phone: e.target.value || null })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Registrar Email (Optional — leave blank to omit)">
            <input
              type="email"
              value={data.email ?? ""}
              onChange={(e) => setData({ ...data, email: e.target.value || null })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Official Facebook URL" required>
            <input
              type="url"
              value={data.facebookUrl}
              onChange={(e) => setData({ ...data, facebookUrl: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Google Maps URL" required>
            <input
              type="url"
              value={data.mapsUrl}
              onChange={(e) => setData({ ...data, mapsUrl: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Weekday Hours" required>
            <input
              type="text"
              value={data.officeHours.weekdays}
              onChange={(e) =>
                setData({ ...data, officeHours: { ...data.officeHours, weekdays: e.target.value } })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Weekend Schedule" required>
            <input
              type="text"
              value={data.officeHours.saturday}
              onChange={(e) =>
                setData({ ...data, officeHours: { ...data.officeHours, saturday: e.target.value } })
              }
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
        <FormField label="Office Hours Note" required>
          <input
            type="text"
            value={data.officeHours.note}
            onChange={(e) =>
              setData({ ...data, officeHours: { ...data.officeHours, note: e.target.value } })
            }
            className={INPUT_CLASS}
          />
        </FormField>
      </section>

      {/* Story, Mission, Vision */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Story, Mission, Vision &amp; Values
        </h2>
        <FormField label="About Story Heading (also anchors Distinctly Datamex)" required>
          <input
            type="text"
            value={data.storyTitle}
            onChange={(e) => setData({ ...data, storyTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </FormField>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold uppercase tracking-[0.06em]">
              Story Paragraphs *
            </span>
            <button
              type="button"
              onClick={() => setData({ ...data, storyParagraphs: [...data.storyParagraphs, ""] })}
              className="inline-flex items-center gap-1 border border-brand-blue px-2.5 py-1 text-[12px] font-semibold uppercase text-brand-blue"
            >
              <Plus className="h-3.5 w-3.5" /> Add Paragraph
            </button>
          </div>
          {data.storyParagraphs.map((para, idx) => (
            <div key={idx} className="flex gap-2">
              <textarea
                rows={2}
                value={para}
                onChange={(e) => {
                  const next = [...data.storyParagraphs];
                  next[idx] = e.target.value;
                  setData({ ...data, storyParagraphs: next });
                }}
                className={INPUT_CLASS}
              />
              <button
                type="button"
                disabled={data.storyParagraphs.length <= 1}
                onClick={() =>
                  setData({
                    ...data,
                    storyParagraphs: data.storyParagraphs.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove story paragraph"
                className="border border-border-hairline px-2.5 text-brand-maroon disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Mission Statement"
            hint="Use line breaks and • or - bullets; they render automatically as paragraphs and bulleted lists."
            required
          >
            <textarea
              rows={7}
              value={data.mission}
              onChange={(e) => setData({ ...data, mission: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField
            label="Vision Statement"
            hint="Use line breaks and • or - bullets if needed."
            required
          >
            <textarea
              rows={7}
              value={data.vision}
              onChange={(e) => setData({ ...data, vision: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <div className="space-y-3 border-t border-border-hairline pt-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold uppercase tracking-[0.06em]">
              Core Values *
            </span>
            <button
              type="button"
              onClick={() =>
                setData({ ...data, coreValues: [...data.coreValues, { title: "", summary: "" }] })
              }
              className="inline-flex items-center gap-1 border border-brand-blue px-2.5 py-1 text-[12px] font-semibold uppercase text-brand-blue"
            >
              <Plus className="h-3.5 w-3.5" /> Add Core Value
            </button>
          </div>
          {data.coreValues.map((cv, idx) => (
            <div key={idx} className="grid gap-2 border border-border-hairline bg-surface-stone p-3 md:grid-cols-[1fr_2fr_auto]">
              <input
                type="text"
                value={cv.title}
                placeholder="Value title"
                onChange={(e) => {
                  const next = [...data.coreValues];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setData({ ...data, coreValues: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={cv.summary}
                placeholder="Value summary"
                onChange={(e) => {
                  const next = [...data.coreValues];
                  next[idx] = { ...next[idx], summary: e.target.value };
                  setData({ ...data, coreValues: next });
                }}
                className={INPUT_CLASS}
              />
              <button
                type="button"
                disabled={data.coreValues.length <= 1}
                onClick={() =>
                  setData({ ...data, coreValues: data.coreValues.filter((_, i) => i !== idx) })
                }
                aria-label="Remove core value"
                className="border border-border-hairline bg-surface-white px-2.5 text-brand-maroon disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="space-y-2 border-t border-border-hairline pt-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold uppercase tracking-[0.06em]">
              Commuting &amp; Landmarks *
            </span>
            <button
              type="button"
              onClick={() => setData({ ...data, commuteLandmarks: [...data.commuteLandmarks, ""] })}
              className="inline-flex items-center gap-1 border border-brand-blue px-2.5 py-1 text-[12px] font-semibold uppercase text-brand-blue"
            >
              <Plus className="h-3.5 w-3.5" /> Add Landmark
            </button>
          </div>
          {data.commuteLandmarks.map((tip, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={tip}
                onChange={(e) => {
                  const next = [...data.commuteLandmarks];
                  next[idx] = e.target.value;
                  setData({ ...data, commuteLandmarks: next });
                }}
                className={INPUT_CLASS}
              />
              <button
                type="button"
                disabled={data.commuteLandmarks.length <= 1}
                onClick={() =>
                  setData({
                    ...data,
                    commuteLandmarks: data.commuteLandmarks.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove landmark"
                className="border border-border-hairline px-2.5 text-brand-maroon disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={busy}
        className="border border-brand-maroon bg-brand-maroon px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark disabled:opacity-60"
      >
        {busy ? "Saving Changes..." : "Save Campus Profile Live"}
      </button>
    </form>
  );
}
