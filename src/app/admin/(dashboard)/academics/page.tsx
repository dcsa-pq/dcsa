import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { AcademicsEditor } from "@/components/admin/AcademicsEditor";
import { getAdminSectionData } from "@/lib/cms/admin-queries";

export default async function AdminAcademicsPage() {
  const sections = await getAdminSectionData();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Curriculum & Pathways"
        title="Academics, SHS Strands & BSIT"
        description="Manage Basic Ed levels, 2026 Academic & TechPro strands, 4-Year BSIT roadmap, and Upcoming Soon to Offer programs."
      />
      <AcademicsEditor initialData={sections.academicsConfig} />
    </div>
  );
}
