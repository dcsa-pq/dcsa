import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { LeadershipManager } from "@/components/admin/LeadershipManager";
import { getAllAdminStaff } from "@/lib/cms/admin-queries";
import { getCurrentAdmin } from "@/lib/cms/auth";

export default async function AdminLeadershipPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return null;
  }

  const staff = await getAllAdminStaff();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Administration & Teaching Roster"
        title="School Leadership & Faculty"
        description="Add, update, reorder, or archive campus administrators, academic coordinators, and teachers."
      />
      <LeadershipManager initialStaff={staff} />
    </div>
  );
}
