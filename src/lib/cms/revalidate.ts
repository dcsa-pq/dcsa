import { revalidatePath, updateTag } from "next/cache";

/**
 * Purge cached CMS data tags for immediate Server Action read-your-own-writes
 * consistency and revalidate affected public App Router paths.
 */
export function revalidateCmsContent(tags: string[], paths: string[] = []): void {
  const uniqueTags = new Set<string>();
  for (const tag of tags) {
    if (tag) {
      uniqueTags.add(tag);
    }
  }
  uniqueTags.add("cms:all");

  for (const tag of uniqueTags) {
    updateTag(tag);
  }

  revalidatePath("/", "layout");

  const uniquePaths = new Set<string>();
  for (const path of paths) {
    if (path && path !== "/") {
      uniquePaths.add(path);
    }
  }
  for (const path of uniquePaths) {
    revalidatePath(path);
  }
}
