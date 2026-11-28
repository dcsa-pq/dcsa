import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { ProfileEditor } from "@/components/admin/ProfileEditor";
import { getAdminSectionData } from "@/lib/cms/admin-queries";

export default async function AdminProfilePage() {
  const sections = await getAdminSectionData();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Campus Identity & Contact"
        title="Campus Profile, Hero & Story"
        description="Update the homepage banner, contact details, office hours, mission, vision, and Sucat commuting guide."
      />
      <ProfileEditor initialData={sections.campusProfile} />
    </div>
  );
}
