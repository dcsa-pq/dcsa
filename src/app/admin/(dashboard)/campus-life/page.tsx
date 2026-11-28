import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { CampusLifeEditor } from "@/components/admin/CampusLifeEditor";
import { getAdminSectionData } from "@/lib/cms/admin-queries";
import { getCurrentAdmin } from "@/lib/cms/auth";

export default async function AdminCampusLifePage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return null;
  }

  const sections = await getAdminSectionData();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Spaces, Community & Attire"
        title="Campus Life & Official Uniforms"
        description="Edit computer laboratory cards, the 5-frame everyday highlight strip, and Senior High / College uniform guidelines."
      />
      <CampusLifeEditor initialData={sections.campusLifeConfig} />
    </div>
  );
}
