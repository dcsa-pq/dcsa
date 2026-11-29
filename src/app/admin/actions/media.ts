"use server";

import { requireVerifiedAdmin } from "@/lib/cms/auth";
import { CAMPUS_MEDIA_BUCKET, validateImageUpload } from "@/lib/cms/upload";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function uploadMediaAction(
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  try {
    await requireVerifiedAdmin();
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unauthorized: verified DCSA admin required.",
    };
  }

  const candidate = formData.get("file");
  if (!(candidate instanceof File)) {
    return { error: "Please attach an image file to upload." };
  }

  const validation = validateImageUpload({
    name: candidate.name,
    type: candidate.type,
    size: candidate.size,
  });

  if ("error" in validation) {
    return { error: validation.error };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase storage is not configured." };
  }

  const buffer = await candidate.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from(CAMPUS_MEDIA_BUCKET)
    .upload(validation.safeKey, buffer, {
      contentType: candidate.type,
      cacheControl: "31536000",
      upsert: true,
    });

  if (uploadError) {
    return { error: `Upload failed: ${uploadError.message}` };
  }

  const { data } = supabase.storage
    .from(CAMPUS_MEDIA_BUCKET)
    .getPublicUrl(validation.safeKey);

  return { url: data.publicUrl };
}
