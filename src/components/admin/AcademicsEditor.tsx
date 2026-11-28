"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { saveAcademicsConfigAction } from "@/app/admin/actions/sections";
import { FormField, INPUT_CLASS, StatusBanner } from "@/components/admin/AdminFormPrimitives";
import type { AcademicsConfigPayload } from "@/lib/cms/schemas";

const SHS_CODES = ["ABM", "HUMSS", "GAS", "ICT", "HE"] as const;

export function AcademicsEditor({ initialData }: { initialData: AcademicsConfigPayload }) {
  const router = useRouter();
  const [data, setData] = useState<AcademicsConfigPayload>(() => structuredClone(initialData));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await saveAcademicsConfigAction(data);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to save academics." });
      } else {
        setFeedback({
          kind: "success",
          message: "Academic pathways, SHS strands, 4-Year BSIT, and Soon to Offer updated live.",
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

      {/* Homepage Pathways */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Homepage Academic Pathway Cards
        </h2>
        <div className="space-y-4">
          {data.pathways.map((pathway, idx) => (
            <div key={pathway.id} className="space-y-3 border border-border-hairline bg-surface-stone p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <FormField label="Pathway Title" required>
                  <input
                    type="text"
                    value={pathway.title}
                    onChange={(e) => {
                      const next = [...data.pathways];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setData({ ...data, pathways: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField label="Level Eyebrow Label" required>
                  <input
                    type="text"
                    value={pathway.levelLabel}
                    onChange={(e) => {
                      const next = [...data.pathways];
                      next[idx] = { ...next[idx], levelLabel: e.target.value };
                      setData({ ...data, pathways: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
              </div>
              <FormField label="Summary" required>
                <textarea
                  rows={2}
                  value={pathway.summary}
                  onChange={(e) => {
                    const next = [...data.pathways];
                    next[idx] = { ...next[idx], summary: e.target.value };
                    setData({ ...data, pathways: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
              <FormField label="Bullet Highlights (one per line)" required>
                <textarea
                  rows={3}
                  value={pathway.highlights.join("\n")}
                  onChange={(e) => {
                    const next = [...data.pathways];
                    next[idx] = { ...next[idx], highlights: e.target.value.split("\n") };
                    setData({ ...data, pathways: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>
          ))}
        </div>
      </section>

      {/* Basic Ed Levels */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Basic Education (Kinder – Grade 10)
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {data.basicEdLevels.map((lvl, idx) => (
            <div key={lvl.id} className="space-y-3 border border-border-hairline bg-surface-stone p-4">
              <FormField label="Level Name" required>
                <input
                  type="text"
                  value={lvl.name}
                  onChange={(e) => {
                    const next = [...data.basicEdLevels];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setData({ ...data, basicEdLevels: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
              <FormField label="Grade Range" required>
                <input
                  type="text"
                  value={lvl.grades}
                  onChange={(e) => {
                    const next = [...data.basicEdLevels];
                    next[idx] = { ...next[idx], grades: e.target.value };
                    setData({ ...data, basicEdLevels: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
              <FormField label="Description" required>
                <textarea
                  rows={3}
                  value={lvl.description}
                  onChange={(e) => {
                    const next = [...data.basicEdLevels];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setData({ ...data, basicEdLevels: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
              <FormField label="Focus Areas (one per line)" required>
                <textarea
                  rows={3}
                  value={lvl.focusAreas.join("\n")}
                  onChange={(e) => {
                    const next = [...data.basicEdLevels];
                    next[idx] = { ...next[idx], focusAreas: e.target.value.split("\n") };
                    setData({ ...data, basicEdLevels: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>
          ))}
        </div>
      </section>

      {/* Senior High Strands */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <div className="flex items-center justify-between border-b border-border-hairline pb-2">
          <h2 className="font-serif text-[20px] font-semibold text-brand-maroon">
            Senior High School Strands (Academic &amp; TechPro)
          </h2>
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                shsStrands: [
                  ...data.shsStrands,
                  {
                    id: `strand-${Date.now()}`,
                    name: "",
                    track: "Academic Strand",
                    alignedCodes: ["GAS"],
                    summary: "",
                    idealFor: "",
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 border border-brand-blue px-2.5 py-1 text-[12px] font-semibold uppercase text-brand-blue"
          >
            <Plus className="h-3.5 w-3.5" /> Add Strand
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {data.shsStrands.map((strand, idx) => (
            <div key={strand.id} className="space-y-3 border border-border-hairline bg-surface-stone p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold uppercase text-brand-blue">
                  Strand #{idx + 1}
                </span>
                <button
                  type="button"
                  disabled={data.shsStrands.length <= 1}
                  onClick={() =>
                    setData({
                      ...data,
                      shsStrands: data.shsStrands.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label="Remove strand"
                  className="border border-border-hairline bg-surface-white p-1.5 text-brand-maroon disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <FormField label="Strand Title" required>
                <input
                  type="text"
                  value={strand.name}
                  onChange={(e) => {
                    const next = [...data.shsStrands];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setData({ ...data, shsStrands: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>

              <FormField label="Track Group" required>
                <select
                  value={strand.track}
                  onChange={(e) => {
                    const next = [...data.shsStrands];
                    next[idx] = {
                      ...next[idx],
                      track: e.target.value as "Academic Strand" | "TechPro Strand",
                    };
                    setData({ ...data, shsStrands: next });
                  }}
                  className={INPUT_CLASS}
                >
                  <option value="Academic Strand">Academic Strand</option>
                  <option value="TechPro Strand">TechPro Strand</option>
                </select>
              </FormField>

              <div className="space-y-1">
                <span className="block text-[13px] font-semibold uppercase tracking-[0.06em]">
                  Aligned Curriculum Codes *
                </span>
                <div className="flex flex-wrap gap-3">
                  {SHS_CODES.map((code) => {
                    const checked = strand.alignedCodes.includes(code);
                    return (
                      <label key={code} className="inline-flex items-center gap-1.5 text-[14px]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const nextCodes = e.target.checked
                              ? [...strand.alignedCodes, code]
                              : strand.alignedCodes.filter((c) => c !== code);
                            const next = [...data.shsStrands];
                            next[idx] = { ...next[idx], alignedCodes: nextCodes };
                            setData({ ...data, shsStrands: next });
                          }}
                          className="h-4 w-4 accent-brand-maroon"
                        />
                        {code}
                      </label>
                    );
                  })}
                </div>
              </div>

              <FormField label="Summary" required>
                <textarea
                  rows={2}
                  value={strand.summary}
                  onChange={(e) => {
                    const next = [...data.shsStrands];
                    next[idx] = { ...next[idx], summary: e.target.value };
                    setData({ ...data, shsStrands: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>

              <FormField label="Best Suited For" required>
                <input
                  type="text"
                  value={strand.idealFor}
                  onChange={(e) => {
                    const next = [...data.shsStrands];
                    next[idx] = { ...next[idx], idealFor: e.target.value };
                    setData({ ...data, shsStrands: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>
          ))}
        </div>
      </section>

      {/* 4-Year BSIT & Soon to Offer */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          College: 4-Year BSIT &amp; Soon to Offer
        </h2>
        <FormField label="College Degree Title" required>
          <input
            type="text"
            value={data.bsitProgram.title}
            onChange={(e) =>
              setData({
                ...data,
                bsitProgram: { ...data.bsitProgram, title: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="BSIT Overview" required>
          <textarea
            rows={3}
            value={data.bsitProgram.overview}
            onChange={(e) =>
              setData({
                ...data,
                bsitProgram: { ...data.bsitProgram, overview: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Core Technical Focus Areas (one per line)" required>
            <textarea
              rows={4}
              value={data.bsitProgram.coreCompetencies.join("\n")}
              onChange={(e) =>
                setData({
                  ...data,
                  bsitProgram: {
                    ...data.bsitProgram,
                    coreCompetencies: e.target.value.split("\n"),
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Graduate Pathways / Careers (one per line)" required>
            <textarea
              rows={4}
              value={data.bsitProgram.careers.join("\n")}
              onChange={(e) =>
                setData({
                  ...data,
                  bsitProgram: {
                    ...data.bsitProgram,
                    careers: e.target.value.split("\n"),
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          {data.bsitProgram.years.map((yr, idx) => (
            <div key={yr.year} className="space-y-2 border border-border-hairline bg-surface-stone p-3">
              <p className="text-[12px] font-semibold uppercase text-brand-blue">{yr.year}</p>
              <input
                type="text"
                value={yr.title}
                onChange={(e) => {
                  const nextYears = [...data.bsitProgram.years];
                  nextYears[idx] = { ...nextYears[idx], title: e.target.value };
                  setData({
                    ...data,
                    bsitProgram: { ...data.bsitProgram, years: nextYears },
                  });
                }}
                className={INPUT_CLASS}
              />
              <textarea
                rows={3}
                value={yr.focus}
                onChange={(e) => {
                  const nextYears = [...data.bsitProgram.years];
                  nextYears[idx] = { ...nextYears[idx], focus: e.target.value };
                  setData({
                    ...data,
                    bsitProgram: { ...data.bsitProgram, years: nextYears },
                  });
                }}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>

        <FormField
          label="Soon to Offer Upcoming College Programs (one per line)"
          hint="Always displayed clearly as Not Yet Open for Enrollment separate from BSIT."
        >
          <textarea
            rows={3}
            value={data.soonToOfferCollege.join("\n")}
            onChange={(e) =>
              setData({
                ...data,
                soonToOfferCollege: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>
      </section>

      <button
        type="submit"
        disabled={busy}
        className="border border-brand-maroon bg-brand-maroon px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark disabled:opacity-60"
      >
        {busy ? "Saving..." : "Save Academics & Strands Live"}
      </button>
    </form>
  );
}
