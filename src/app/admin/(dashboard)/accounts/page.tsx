import { AdminPageHeader } from "@/components/admin/AdminFormPrimitives";
import { AccountsManager } from "@/components/admin/AccountsManager";
import { getAdminUsersList } from "@/lib/cms/admin-queries";
import { getCurrentAdmin } from "@/lib/cms/auth";

export default async function AdminAccountsPage() {
  const currentAdmin = await getCurrentAdmin();
  if (!currentAdmin) {
    return null;
  }

  const admins = await getAdminUsersList();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Staff Access Control"
        title="Admin Accounts & Passwords"
        description="Create new invite-only campus admin accounts, manage colleague passwords without SMTP, or update your own password."
      />
      <AccountsManager
        initialAdmins={admins}
        currentAdminUserId={currentAdmin.userId}
        currentAdminEmail={currentAdmin.email}
      />
    </div>
  );
}
