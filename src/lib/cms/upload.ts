export const CAMPUS_MEDIA_BUCKET = "campus-media";
export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const LOCAL_IMAGE_PRESETS = [
  { label: "Campus Hero Courtyard", value: "/images/hero-campus.jpg" },
  { label: "BSIT Computer Lab", value: "/images/bsit-lab.jpg" },
  { label: "4th-Year BSIT OJT Orientation", value: "/images/news-ojt-orientation.jpg" },
  { label: "Senior High School Uniform Cutout", value: "/images/uniform-shs.png" },
  { label: "College (BSIT) Uniform Cutout", value: "/images/uniform-college.png" },
  { label: "Uniform Guide Collage", value: "/images/uniform-guide.jpg" },
  { label: "DCSA Official Crest", value: "/images/dcsa-crest.png" },
  { label: "Bonifacio Day Advisory", value: "/images/news-bonifacio.jpg" },
  { label: "Tech For Tomorrow SHS", value: "/images/news-tech-tomorrow.jpg" },
  { label: "Basic Ed Safety Drill", value: "/images/news-safety-drill.jpg" },
  { label: "DRRMO Basic Life Support", value: "/images/news-drrmo.jpg" },
  { label: "SHS Academic Classroom", value: "/images/news-shs.jpg" },
  { label: "Basic Ed Learning", value: "/images/news-basiced.jpg" },
  { label: "BSIT Capstone Exhibit", value: "/images/news-capstone.jpg" },
  { label: "Walk-In Admissions Desk", value: "/images/news-enrollment.jpg" },
  { label: "Life Strip 1 — Mentorship", value: "/images/life-1.jpg" },
  { label: "Life Strip 2 — BSIT Labs", value: "/images/life-2.jpg" },
  { label: "Life Strip 3 — Senior High", value: "/images/life-3.jpg" },
  { label: "Life Strip 4 — Early Learning", value: "/images/life-4.jpg" },
  { label: "Life Strip 5 — Community", value: "/images/life-5.jpg" },
] as const;

export interface UploadFileLike {
  name: string;
  type: string;
  size: number;
}

export function validateImageUpload(
  file: UploadFileLike,
  timestamp = Date.now()
): { safeKey: string } | { error: string } {
  const ext = ALLOWED_IMAGE_MIME_TO_EXT[file.type.toLowerCase()];
  if (!ext) {
    return {
      error: "Only JPEG, PNG, and WebP images are permitted (SVG, HTML, and documents are blocked).",
    };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { error: "Selected image file is empty." };
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return { error: "Image file exceeds the 5 MB upload limit." };
  }

  const baseName = file.name.split(/[\\/]/).pop() ?? "image";
  const withoutExt = baseName.replace(/\.[^.]+$/, "");
  const safeSlug =
    withoutExt
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "image";

  return { safeKey: `cms/${timestamp}-${safeSlug}.${ext}` };
}

export const MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024;

export const ALLOWED_VIDEO_MIME_TO_EXT: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function validateVideoUpload(
  file: UploadFileLike,
  timestamp = Date.now()
): { safeKey: string } | { error: string } {
  const ext = ALLOWED_VIDEO_MIME_TO_EXT[file.type.toLowerCase()];
  if (!ext) {
    return { error: "Only MP4 and WebM videos are permitted." };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { error: "Selected video file is empty." };
  }

  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    return {
      error: "Video exceeds the 50 MB upload limit. Compress it first (aim for under 15 MB for fast page loads).",
    };
  }

  const baseName = file.name.split(/[\\/]/).pop() ?? "video";
  const safeSlug =
    baseName
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "video";

  return { safeKey: `cms/videos/${timestamp}-${safeSlug}.${ext}` };
}
