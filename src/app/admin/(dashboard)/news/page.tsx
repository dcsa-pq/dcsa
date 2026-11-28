import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { NewsManager } from "@/components/admin/NewsManager";
import { getAllAdminNews } from "@/lib/cms/admin-queries";

export default async function AdminNewsPage() {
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
