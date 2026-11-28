import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { AdmissionsEditor } from "@/components/admin/AdmissionsEditor";
import { getAdminSectionData } from "@/lib/cms/admin-queries";
import { getCurrentAdmin } from "@/lib/cms/auth";

export default async function AdminAdmissionsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return null;
  }

  const sections = await getAdminSectionData();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Enrollment & Vouchers"
        title="Admissions, 2026 Perks & FAQs"
        description="Edit K–JHS Free Tuition, DepEd Voucher perks, Bring-a-Friend rewards, walk-in steps, checklists, and FAQs."
      />
      <AdmissionsEditor initialData={sections.admissionsConfig} />
    </div>
  );
}
