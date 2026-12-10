import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUnreadCount } from "@/lib/data";
import { StaffShell } from "@/components/staff/staff-shell";

export default async function SecurityLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getSession();
  if (!profile) redirect("/login?next=/security");
  if (!["security", "admin"].includes(profile.role)) redirect("/akses-ditolak");
  const unread = await getUnreadCount(profile.id);
  return (
    <StaffShell profile={profile} unread={unread} mode="security">
      {children}
    </StaffShell>
  );
}
