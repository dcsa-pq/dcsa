"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { saveAdmissionsConfigAction } from "@/app/admin/actions/sections";
import { FormField, INPUT_CLASS, StatusBanner } from "@/components/admin/AdminFormPrimitives";
import type { AdmissionsConfigPayload } from "@/lib/cms/schemas";

export function AdmissionsEditor({ initialData }: { initialData: AdmissionsConfigPayload }) {
  const router = useRouter();
  const [data, setData] = useState<AdmissionsConfigPayload>(() => structuredClone(initialData));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await saveAdmissionsConfigAction(data);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to save admissions guide." });
      } else {
        setFeedback({
          kind: "success",
          message: "2026 admission perks, checklists, and FAQs published live.",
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

      {/* 2026 Perks & Voucher */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          2026 Perks, DepEd Voucher &amp; Referral Program
        </h2>
        <FormField label="Campaign Headline" required>
          <input
            type="text"
            value={data.perks2026.headline}
            onChange={(e) =>
              setData({ ...data, perks2026: { ...data.perks2026, headline: e.target.value } })
            }
            className={INPUT_CLASS}
          />
        </FormField>

        <div className="grid gap-4 md:grid-cols-3">
          <FormField label="K–JHS Offer Level" required>
            <input
              type="text"
              value={data.perks2026.basicEdOffer.level}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    basicEdOffer: { ...data.perks2026.basicEdOffer, level: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="K–JHS Highlight" required>
            <input
              type="text"
              value={data.perks2026.basicEdOffer.highlight}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    basicEdOffer: { ...data.perks2026.basicEdOffer, highlight: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="K–JHS Detail" required>
            <input
              type="text"
              value={data.perks2026.basicEdOffer.detail}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    basicEdOffer: { ...data.perks2026.basicEdOffer, detail: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <FormField label="Referral Title" required>
            <input
              type="text"
              value={data.perks2026.referralPerk.title}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    referralPerk: { ...data.perks2026.referralPerk, title: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Referral Highlight" required>
            <input
              type="text"
              value={data.perks2026.referralPerk.highlight}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    referralPerk: { ...data.perks2026.referralPerk, highlight: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Referral Detail" required>
            <input
              type="text"
              value={data.perks2026.referralPerk.detail}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    referralPerk: { ...data.perks2026.referralPerk, detail: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="SHS Voucher Title" required>
            <input
              type="text"
              value={data.perks2026.shsVoucher.title}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    shsVoucher: { ...data.perks2026.shsVoucher, title: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="SHS Highlights (comma-separated)" required>
            <input
              type="text"
              value={data.perks2026.shsVoucher.highlights.join(", ")}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    shsVoucher: {
                      ...data.perks2026.shsVoucher,
                      highlights: e.target.value.split(",").map((s) => s.trim()),
                    },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold uppercase tracking-[0.06em]">
              SHS DepEd Voucher Benefit Lines *
            </span>
            <button
              type="button"
              onClick={() =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    shsVoucher: {
                      ...data.perks2026.shsVoucher,
                      items: [...data.perks2026.shsVoucher.items, ""],
                    },
                  },
                })
              }
              className="inline-flex items-center gap-1 border border-brand-blue px-2.5 py-1 text-[12px] font-semibold uppercase text-brand-blue"
            >
              <Plus className="h-3.5 w-3.5" /> Add Benefit
            </button>
          </div>
          {data.perks2026.shsVoucher.items.map((item, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) => {
                  const next = [...data.perks2026.shsVoucher.items];
                  next[idx] = e.target.value;
                  setData({
                    ...data,
                    perks2026: {
                      ...data.perks2026,
                      shsVoucher: { ...data.perks2026.shsVoucher, items: next },
                    },
                  });
                }}
                className={INPUT_CLASS}
              />
              <button
                type="button"
                disabled={data.perks2026.shsVoucher.items.length <= 1}
                onClick={() =>
                  setData({
                    ...data,
                    perks2026: {
                      ...data.perks2026,
                      shsVoucher: {
                        ...data.perks2026.shsVoucher,
                        items: data.perks2026.shsVoucher.items.filter((_, i) => i !== idx),
                      },
                    },
                  })
                }
                aria-label="Remove voucher item"
                className="border border-border-hairline px-2.5 text-brand-maroon disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <FormField label="SHS DepEd Voucher Terms & Conditions (one per line)" required>
          <textarea
            rows={3}
            value={data.perks2026.shsVoucher.terms.join("\n")}
            onChange={(e) =>
              setData({
                ...data,
                perks2026: {
                  ...data.perks2026,
                  shsVoucher: {
                    ...data.perks2026.shsVoucher,
                    terms: e.target.value.split("\n"),
                  },
                },
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>

        <div className="grid gap-4 md:grid-cols-3">
          <FormField label="College BSIT Offer Level" required>
            <input
              type="text"
              value={data.perks2026.bsitOffer.level}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    bsitOffer: { ...data.perks2026.bsitOffer, level: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="College BSIT Highlight" required>
            <input
              type="text"
              value={data.perks2026.bsitOffer.highlight}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    bsitOffer: { ...data.perks2026.bsitOffer, highlight: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="College BSIT Detail" required>
            <input
              type="text"
              value={data.perks2026.bsitOffer.detail}
              onChange={(e) =>
                setData({
                  ...data,
                  perks2026: {
                    ...data.perks2026,
                    bsitOffer: { ...data.perks2026.bsitOffer, detail: e.target.value },
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        <FormField label="Early Bird Enrollment Discounts (one per line)" required>
          <textarea
            rows={3}
            value={data.perks2026.earlyBirdDiscounts.join("\n")}
            onChange={(e) =>
              setData({
                ...data,
                perks2026: {
                  ...data.perks2026,
                  earlyBirdDiscounts: e.target.value.split("\n"),
                },
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField label="Classroom Amenities (comma-separated)" required>
          <input
            type="text"
            value={data.perks2026.amenities.join(", ")}
            onChange={(e) =>
              setData({
                ...data,
                perks2026: {
                  ...data.perks2026,
                  amenities: e.target.value.split(",").map((s) => s.trim()),
                },
              })
            }
            className={INPUT_CLASS}
          />
        </FormField>
      </section>

      {/* Walk-in Steps */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Walk-In Enrollment Steps
        </h2>
        <div className="space-y-3">
          {data.enrollmentSteps.map((step, idx) => (
            <div
              key={idx}
              className="grid gap-3 border border-border-hairline bg-surface-stone p-4 md:grid-cols-[120px_1fr_2fr]"
            >
              <input
                type="text"
                value={step.step}
                onChange={(e) => {
                  const next = [...data.enrollmentSteps];
                  next[idx] = { ...next[idx], step: e.target.value };
                  setData({ ...data, enrollmentSteps: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={step.title}
                onChange={(e) => {
                  const next = [...data.enrollmentSteps];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setData({ ...data, enrollmentSteps: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={step.description}
                onChange={(e) => {
                  const next = [...data.enrollmentSteps];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setData({ ...data, enrollmentSteps: next });
                }}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Requirements Tabs Checklists */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <h2 className="border-b border-border-hairline pb-2 font-serif text-[20px] font-semibold text-brand-maroon">
          Documentary Requirements Checklists
        </h2>
        <div className="space-y-5">
          {data.requirementGroups.map((group, gIdx) => (
            <div key={group.id} className="space-y-3 border border-border-hairline bg-surface-stone p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <FormField label={`${group.id.toUpperCase()} Tab Label`} required>
                  <input
                    type="text"
                    value={group.label}
                    onChange={(e) => {
                      const next = [...data.requirementGroups];
                      next[gIdx] = { ...next[gIdx], label: e.target.value };
                      setData({ ...data, requirementGroups: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField label="Subtitle" required>
                  <input
                    type="text"
                    value={group.subtitle}
                    onChange={(e) => {
                      const next = [...data.requirementGroups];
                      next[gIdx] = { ...next[gIdx], subtitle: e.target.value };
                      setData({ ...data, requirementGroups: next });
                    }}
                    className={INPUT_CLASS}
                  />
                </FormField>
              </div>

              {group.sections.map((sec, sIdx) => (
                <div key={sIdx} className="space-y-2 border border-border-hairline bg-surface-white p-3">
                  <FormField label="Applicant Audience Heading" required>
                    <input
                      type="text"
                      value={sec.audience}
                      onChange={(e) => {
                        const next = [...data.requirementGroups];
                        const nextSecs = [...next[gIdx].sections];
                        nextSecs[sIdx] = { ...nextSecs[sIdx], audience: e.target.value };
                        next[gIdx] = { ...next[gIdx], sections: nextSecs };
                        setData({ ...data, requirementGroups: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  </FormField>
                  <FormField label="Document Lines (one per line)" required>
                    <textarea
                      rows={4}
                      value={sec.documents.join("\n")}
                      onChange={(e) => {
                        const next = [...data.requirementGroups];
                        const nextSecs = [...next[gIdx].sections];
                        nextSecs[sIdx] = {
                          ...nextSecs[sIdx],
                          documents: e.target.value.split("\n"),
                        };
                        next[gIdx] = { ...next[gIdx], sections: nextSecs };
                        setData({ ...data, requirementGroups: next });
                      }}
                      className={INPUT_CLASS}
                    />
                  </FormField>
                </div>
              ))}

              <FormField label="Important Notes" required>
                <input
                  type="text"
                  value={group.notes}
                  onChange={(e) => {
                    const next = [...data.requirementGroups];
                    next[gIdx] = { ...next[gIdx], notes: e.target.value };
                    setData({ ...data, requirementGroups: next });
                  }}
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4 border border-border-hairline bg-surface-white p-6">
        <div className="flex items-center justify-between border-b border-border-hairline pb-2">
          <h2 className="font-serif text-[20px] font-semibold text-brand-maroon">
            Admissions FAQs
          </h2>
          <button
            type="button"
            onClick={() =>
              setData({
                ...data,
                faqs: [...data.faqs, { id: `faq-${Date.now()}`, question: "", answer: "" }],
              })
            }
            className="inline-flex items-center gap-1 border border-brand-blue px-2.5 py-1 text-[12px] font-semibold uppercase text-brand-blue"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        </div>

        <div className="space-y-3">
          {data.faqs.map((faq, idx) => (
            <div key={faq.id} className="space-y-2 border border-border-hairline bg-surface-stone p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={faq.question}
                  placeholder="Question"
                  onChange={(e) => {
                    const next = [...data.faqs];
                    next[idx] = { ...next[idx], question: e.target.value };
                    setData({ ...data, faqs: next });
                  }}
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  disabled={data.faqs.length <= 1}
                  onClick={() =>
                    setData({ ...data, faqs: data.faqs.filter((_, i) => i !== idx) })
                  }
                  aria-label="Remove FAQ"
                  className="border border-border-hairline bg-surface-white px-2.5 text-brand-maroon disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.answer}
                placeholder="Answer"
                onChange={(e) => {
                  const next = [...data.faqs];
                  next[idx] = { ...next[idx], answer: e.target.value };
                  setData({ ...data, faqs: next });
                }}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={busy}
        className="border border-brand-maroon bg-brand-maroon px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark disabled:opacity-60"
      >
        {busy ? "Saving..." : "Save Admissions & Perks Live"}
      </button>
    </form>
  );
}
