"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Film, Image as ImageIcon, RotateCcw, Upload, X } from "lucide-react";
import { emitAdminNotice } from "@/components/admin/AdminNoticeHost";
import {
  CAMPUS_MEDIA_BUCKET,
  LOCAL_IMAGE_PRESETS,
  validateImageUpload,
  validateVideoUpload,
} from "@/lib/cms/upload";
import { DEFAULT_HERO_VIDEO_URL } from "@/lib/cms/hero-video";
import { uploadMediaAction } from "@/app/admin/actions/media";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Skeleton } from "@/components/Skeleton";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border-hairline bg-surface-white px-6 py-5 sm:flex-row sm:items-end">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue">
          {eyebrow}
        </p>
        <h1 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-text-primary">
          {title}
        </h1>
        <p className="mt-1 text-[14px] text-text-secondary">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function StatusBanner({
  kind,
  message,
  notify = true,
}: {
  kind: "error" | "success" | "info";
  message: string;
  notify?: boolean;
}) {
  useEffect(() => {
    if (notify && message) {
      emitAdminNotice({ kind, message });
    }
  }, [notify, kind, message]);

  const styles =
    kind === "error"
      ? "border-brand-maroon bg-[#FDF3F3] text-brand-maroon"
      : kind === "success"
        ? "border-[#166534] bg-[#F0FDF4] text-[#166534]"
        : "border-brand-blue bg-[#F4F5FA] text-brand-blue";

  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 border px-4 py-3 text-[14px] font-medium ${styles}`}
    >
      {kind === "error" ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  );
}

export function SaveSectionFooter({
  busy,
  idleLabel,
  busyLabel,
  feedback,
}: {
  busy: boolean;
  idleLabel: string;
  busyLabel: string;
  feedback: { kind: "success" | "error"; message: string } | null;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="submit"
        disabled={busy}
        className="border border-brand-maroon bg-brand-maroon px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark disabled:opacity-60"
      >
        {busy ? busyLabel : idleLabel}
      </button>
      {feedback && (
        <div className="min-w-[260px] flex-1">
          <StatusBanner kind={feedback.kind} message={feedback.message} notify={false} />
        </div>
      )}
    </div>
  );
}

export function FormField({
  label,
  htmlFor,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary"
      >
        {label}
        {required && <span className="ml-1 text-brand-maroon">*</span>}
      </label>
      {children}
      {hint && <p className="text-[12px] text-text-secondary">{hint}</p>}
    </div>
  );
}

export const INPUT_CLASS =
  "w-full border border-border-hairline bg-surface-white px-3.5 py-2 text-[15px] text-text-primary placeholder:text-text-muted focus:border-brand-maroon focus:outline-none";

export function ImagePickerField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  hint?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const precheck = validateImageUpload({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if ("error" in precheck) {
      setUploadError(precheck.error);
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const res = await uploadMediaAction(formData);
      if (res.error) {
        setUploadError(res.error);
      } else if (res.url) {
        onChange(res.url);
      }
    } catch {
      setUploadError("Unexpected error during image upload.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2 border border-border-hairline bg-surface-stone p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary">
          <ImageIcon className="h-4 w-4 text-brand-blue" aria-hidden="true" />
          {label}
        </span>

        <label className="inline-flex cursor-pointer items-center gap-1.5 border border-brand-maroon bg-brand-maroon px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors hover:bg-brand-maroon-dark">
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          {uploading ? "Uploading..." : "Upload Image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden border border-border-hairline bg-surface-white">
          {uploading ? (
            <div
              role="status"
              aria-busy="true"
              aria-label="Uploading image preview"
              className="h-full w-full"
            >
              <Skeleton className="h-full w-full" />
            </div>
          ) : value ? (
            <img src={value} alt="Selected preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-[12px] text-text-muted">No image</span>
          )}
        </div>

        <div className="space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or https://..."
            className={INPUT_CLASS}
            aria-label={`${label} path or URL`}
          />
          <select
            value={LOCAL_IMAGE_PRESETS.some((p) => p.value === value) ? value : ""}
            onChange={(e) => {
              if (e.target.value) onChange(e.target.value);
            }}
            className={INPUT_CLASS}
            aria-label={`Choose bundled preset for ${label}`}
          >
            <option value="">Select bundled campus photo...</option>
            {LOCAL_IMAGE_PRESETS.map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label} ({preset.value})
              </option>
            ))}
          </select>
        </div>
      </div>

      {hint && <p className="text-[12px] text-text-secondary">{hint}</p>}
      {uploadError && <StatusBanner kind="error" message={uploadError} />}
    </div>
  );
}

export function VideoPickerField({
  label,
  value,
  onChange,
  posterUrl,
  hint,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  posterUrl?: string;
  hint?: string;
}) {
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const uploading = progressLabel !== null;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validation = validateVideoUpload({ name: file.name, type: file.type, size: file.size });
    if ("error" in validation) {
      setUploadError(validation.error);
      return;
    }

    setUploadError(null);
    setProgressLabel(`Uploading ${(file.size / 1024 / 1024).toFixed(1)} MB...`);
    try {
      // Direct browser → Storage upload: videos exceed the server-action body limit.
      // Storage RLS only permits inserts from verified admin accounts.
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.storage
        .from(CAMPUS_MEDIA_BUCKET)
        .upload(validation.safeKey, file, {
          contentType: file.type,
          cacheControl: "31536000",
          upsert: false,
        });

      if (error) {
        setUploadError(`Upload failed: ${error.message}`);
        return;
      }

      const { data } = supabase.storage.from(CAMPUS_MEDIA_BUCKET).getPublicUrl(validation.safeKey);
      onChange(data.publicUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Unexpected error during video upload.");
    } finally {
      setProgressLabel(null);
    }
  };

  return (
    <div className="space-y-2 border border-border-hairline bg-surface-stone p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary">
          <Film className="h-4 w-4 text-brand-blue" aria-hidden="true" />
          {label}
        </span>

        <div className="flex flex-wrap gap-2">
          {value !== DEFAULT_HERO_VIDEO_URL && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_HERO_VIDEO_URL)}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 border border-brand-blue bg-surface-white px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-brand-blue transition-colors hover:bg-brand-blue hover:text-text-inverse disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Use Default Video
            </button>
          )}
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 border border-border-hairline bg-surface-white px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-text-secondary transition-colors hover:border-brand-maroon hover:text-brand-maroon disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Photo Only
            </button>
          )}
          <label className="inline-flex cursor-pointer items-center gap-1.5 border border-brand-maroon bg-brand-maroon px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-text-inverse transition-colors hover:bg-brand-maroon-dark">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {progressLabel ?? "Upload Video"}
            <input
              type="file"
              accept="video/mp4,video/webm"
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
        <div className="flex aspect-video items-center justify-center overflow-hidden border border-border-hairline bg-[#131D20]">
          {uploading ? (
            <div role="status" aria-busy="true" aria-label="Uploading video" className="h-full w-full">
              <Skeleton className="h-full w-full" />
            </div>
          ) : value ? (
            <video
              key={value}
              src={value}
              poster={posterUrl}
              muted
              loop
              playsInline
              controls
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="px-3 text-center text-[12px] text-text-inverse-muted">
              Video off — hero photograph is shown
            </span>
          )}
        </div>

        <div className="space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/videos/... or https://... (leave blank for photo only)"
            className={INPUT_CLASS}
            aria-label={`${label} path or URL`}
          />
          <p className="text-[12px] leading-relaxed text-text-secondary">
            MP4 or WebM, max 50 MB. For fast loading, upload a muted 1080p clip under 15 MB. The
            hero photograph is shown while the video loads and for visitors who prefer reduced motion.
          </p>
        </div>
      </div>

      {hint && <p className="text-[12px] text-text-secondary">{hint}</p>}
      {uploadError && <StatusBanner kind="error" message={uploadError} />}
    </div>
  );
}
