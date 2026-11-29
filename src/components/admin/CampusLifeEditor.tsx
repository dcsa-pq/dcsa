"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { saveCampusLifeConfigAction } from "@/app/admin/actions/sections";
import {
  FormField,
  ImagePickerField,
  INPUT_CLASS,
  SaveSectionFooter,
  StatusBanner,
} from "@/components/admin/AdminFormPrimitives";
import type { CampusLifeConfigPayload } from "@/lib/cms/schemas";

export function CampusLifeEditor({ initialData }: { initialData: CampusLifeConfigPayload }) {
  const router = useRouter();
  const [data, setData] = useState<CampusLifeConfigPayload>(() => structuredClone(initialData));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await saveCampusLifeConfigAction(data);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to save Campus Life." });
      } else {
        setFeedback({
          kind: "success",
          message: "Facilities, Campus Life highlight strip, and Uniform Guide published live.",
        });
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.message} />}

      {/* Facilities */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <div className="flex items-center justify-between border-b border-border-hairline pb-2">
          <h2 className="font-serif text-[20px] font-semibold text-brand-maroon">
            Facilities &amp; Learning Spaces
          </h2>
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                facilities: [
                  ...data.facilities,
                  {
                    title: "",
                    description: "",
                    image: "/images/bsit-lab.jpg",
                    imageAlt: "",
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 border border-brand-blue px-2.5 py-1 text-[12px] font-semibold uppercase text-brand-blue"
          >
            <Plus className="h-3.5 w-3.5" /> Add Facility
          </button>
        </div>

        <div className="space-y-4">
          {data.facilities.map((facility, idx) => (
            <div key={idx} className="space-y-3 border border-border-hairline bg-surface-stone p-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase text-brand-blue">
                  Facility Card #{idx + 1}
                </span>
                <button
                  type="button"
                  disabled={data.facilities.length <= 1}
                  onClick={() =>
                    setData({
                      ...data,
                      facilities: data.facilities.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label="Remove facility"
                  className="border border-border-hairline bg-surface-white p-1.5 text-brand-maroon disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <FormField label="Facility Title" required>
                  <input
                    type="text"
                    value={facility.title}
                    onChange={(e) => {
                      const next = [...data.facilities];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setData({ ...data, facilities: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField label="Image Alt Text" required>
                  <input
                    type="text"
                    value={facility.imageAlt}
                    onChange={(e) => {
                      const next = [...data.facilities];
                      next[idx] = { ...next[idx], imageAlt: e.target.value };
                      setData({ ...data, facilities: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
              </div>
              <FormField label="Description" required>
                <textarea
                  rows={2}
                  value={facility.description}
                  onChange={(e) => {
                    const next = [...data.facilities];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setData({ ...data, facilities: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
              <ImagePickerField
                label={`Facility Photo #${idx + 1}`}
                value={facility.image}
                onChange={(url) => {
                  const next = [...data.facilities];
                  next[idx] = { ...next[idx], image: url };
                  setData({ ...data, facilities: next });
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Campus Life Strip (defaults to 5 frames) */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <div className="flex items-center justify-between border-b border-border-hairline pb-2">
          <h2 className="font-serif text-[20px] font-semibold text-brand-maroon">
            Campus Life Portrait Strip ({data.campusLifeStrip.length} Frames)
          </h2>
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                campusLifeStrip: [
                  ...data.campusLifeStrip,
                  {
                    id: `life-${Date.now()}`,
                    title: "",
                    caption: "",
                    image: "/images/life-1.jpg",
                    imageAlt: "",
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 border border-brand-blue px-2.5 py-1 text-[12px] font-semibold uppercase text-brand-blue"
          >
            <Plus className="h-3.5 w-3.5" /> Add Frame
          </button>
        </div>

        <div className="space-y-4">
          {data.campusLifeStrip.map((frame, idx) => (
            <div key={frame.id} className="space-y-3 border border-border-hairline bg-surface-stone p-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase text-brand-blue">
                  Frame #{idx + 1}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const next = [...data.campusLifeStrip];
                      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                      setData({ ...data, campusLifeStrip: next });
                    }}
                    aria-label="Move frame up"
                    className="border border-border-hairline bg-surface-white p-1.5 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === data.campusLifeStrip.length - 1}
                    onClick={() => {
                      const next = [...data.campusLifeStrip];
                      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                      setData({ ...data, campusLifeStrip: next });
                    }}
                    aria-label="Move frame down"
                    className="border border-border-hairline bg-surface-white p-1.5 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={data.campusLifeStrip.length <= 1}
                    onClick={() =>
                      setData({
                        ...data,
                        campusLifeStrip: data.campusLifeStrip.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Remove frame"
                    className="border border-border-hairline bg-surface-white p-1.5 text-brand-maroon disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <FormField label="Title" required>
                  <input
                    type="text"
                    value={frame.title}
                    onChange={(e) => {
                      const next = [...data.campusLifeStrip];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setData({ ...data, campusLifeStrip: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField label="Caption" required>
                  <input
                    type="text"
                    value={frame.caption}
                    onChange={(e) => {
                      const next = [...data.campusLifeStrip];
                      next[idx] = { ...next[idx], caption: e.target.value };
                      setData({ ...data, campusLifeStrip: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField label="Alt Description" required>
                  <input
                    type="text"
                    value={frame.imageAlt}
                    onChange={(e) => {
                      const next = [...data.campusLifeStrip];
                      next[idx] = { ...next[idx], imageAlt: e.target.value };
                      setData({ ...data, campusLifeStrip: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
              </div>
              <ImagePickerField
                label={`Strip Photo #${idx + 1}`}
                value={frame.image}
                onChange={(url) => {
                  const next = [...data.campusLifeStrip];
                  next[idx] = { ...next[idx], image: url };
                  setData({ ...data, campusLifeStrip: next });
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Official Uniform Guide */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Official Uniform Guide
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Eyebrow" required>
            <input
              type="text"
              value={data.uniformGuide.eyebrow}
              onChange={(e) =>
                setData({
                  ...data,
                  uniformGuide: { ...data.uniformGuide, eyebrow: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Heading" required>
            <input
              type="text"
              value={data.uniformGuide.title}
              onChange={(e) =>
                setData({
                  ...data,
                  uniformGuide: { ...data.uniformGuide, title: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <FormField label="Description" required>
          <textarea
            rows={2}
            value={data.uniformGuide.description}
            onChange={(e) =>
              setData({
                ...data,
                uniformGuide: { ...data.uniformGuide, description: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          {data.uniformGuide.levels.map((level, idx) => {
            const fallbackImage =
              level.accent === "blue" || idx === 0
                ? "/images/uniform-shs.png"
                : "/images/uniform-college.png";
            const fallbackAlt = `${level.label} official uniform at Datamex College of Saint Adeline – Parañaque`;
            return (
              <div key={idx} className="space-y-3 border border-border-hairline bg-surface-stone p-4">
                <FormField label="Academic Level Label" required>
                  <input
                    type="text"
                    value={level.label}
                    onChange={(e) => {
                      const nextLevels = [...data.uniformGuide.levels];
                      nextLevels[idx] = { ...nextLevels[idx], label: e.target.value };
                      setData({
                        ...data,
                        uniformGuide: { ...data.uniformGuide, levels: nextLevels },
                      });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <ImagePickerField
                  label={`${level.label || "Level"} Uniform Image`}
                  hint="Transparent PNG cutouts float directly on the page background."
                  value={level.image ?? fallbackImage}
                  onChange={(url) => {
                    const nextLevels = [...data.uniformGuide.levels];
                    nextLevels[idx] = { ...nextLevels[idx], image: url };
                    setData({
                      ...data,
                      uniformGuide: { ...data.uniformGuide, levels: nextLevels },
                    });
                  }}
                />
                <FormField label="Image Alt Description">
                  <input
                    type="text"
                    value={level.imageAlt ?? fallbackAlt}
                    onChange={(e) => {
                      const nextLevels = [...data.uniformGuide.levels];
                      nextLevels[idx] = { ...nextLevels[idx], imageAlt: e.target.value };
                      setData({
                        ...data,
                        uniformGuide: { ...data.uniformGuide, levels: nextLevels },
                      });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField label="Uniform Guidelines (one per line)" required>
                  <textarea
                    rows={4}
                    value={level.items.join("\n")}
                    onChange={(e) => {
                      const nextLevels = [...data.uniformGuide.levels];
                      nextLevels[idx] = {
                        ...nextLevels[idx],
                        items: e.target.value.split("\n"),
                      };
                      setData({
                        ...data,
                        uniformGuide: { ...data.uniformGuide, levels: nextLevels },
                      });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
              </div>
            );
          })}
        </div>

        <FormField label="Footer Note" required>
          <input
            type="text"
            value={data.uniformGuide.note}
            onChange={(e) =>
              setData({
                ...data,
                uniformGuide: { ...data.uniformGuide, note: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>
      </section>

      {/* Annual School Events */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Annual School Events &amp; Campus Traditions
        </h2>
        <FormField
          label="Recurring School Events (one per line)"
          hint="Displayed in the Annual School Events section on /campus-life."
          required
        >
          <textarea
            rows={6}
            value={data.annualSchoolEvents.join("\n")}
            onChange={(e) =>
              setData({
                ...data,
                annualSchoolEvents: e.target.value.split("\n"),
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>
      </section>

      <SaveSectionFooter
        busy={busy}
        idleLabel="Save Campus Life & Uniforms Live"
        busyLabel="Saving..."
        feedback={feedback}
      />
    </form>
  );
}
