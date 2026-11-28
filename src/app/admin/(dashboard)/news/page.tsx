import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { NewsManager } from "@/components/admin/NewsManager";
import { getAllAdminNews } from "@/lib/cms/admin-queries";
import { getCurrentAdmin } from "@/lib/cms/auth";

export default async function AdminNewsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return null;
  }

  const articles = await getAllAdminNews();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Editorial & Advisories"
        title="News & Advisories"
        description="Post new announcements, toggle Published / Draft visibility, upload flyers, and edit story details."
      />
      <NewsManager initialArticles={articles} />
    </div>
  );
}
