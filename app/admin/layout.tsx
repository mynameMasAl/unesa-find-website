import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUnreadCount } from "@/lib/data";
import { StaffShell } from "@/components/staff/staff-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getSession();
  if (!profile) redirect("/login?next=/admin");
  if (profile.role !== "admin") redirect("/akses-ditolak");
  const unread = await getUnreadCount(profile.id);
  return (
    <StaffShell profile={profile} unread={unread} mode="admin">
      {children}
    </StaffShell>
  );
}
