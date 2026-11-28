import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { EventsManager } from "@/components/admin/EventsManager";
import { getAllAdminEvents } from "@/lib/cms/admin-queries";

export default async function AdminEventsPage() {
  const events = await getAllAdminEvents();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Academic & Campus Schedule"
        title="Campus Events Calendar"
        description="Manage upcoming orientation schedules, IT exhibits, strand showcases, and academic dates."
      />
      <EventsManager initialEvents={events} />
    </div>
  );
}
