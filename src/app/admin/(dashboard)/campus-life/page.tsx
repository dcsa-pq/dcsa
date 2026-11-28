import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { CampusLifeEditor } from "@/components/admin/CampusLifeEditor";
import { getAdminSectionData } from "@/lib/cms/admin-queries";

export default async function AdminCampusLifePage() {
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
