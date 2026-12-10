import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, CheckCheck, Mail } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getNotifications } from "@/lib/data";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/actions/notifications";
import { NOTIFICATION_STYLE } from "@/lib/constants";
import { formatClockWIB, formatDateTimeWIB } from "@/lib/format";
import { EmptyState } from "@/components/ui/feedback";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Notifikasi" };

const toneClasses = {
  blue: "border-[#cfe0f7] bg-blueLight text-primary",
  green: "border-[#c8e9d8] bg-greenLight text-green",
  red: "border-[#f2c9c9] bg-redLight text-red",
  amber: "border-[#f5e1a6] bg-amberLight text-amber",
};

export default async function NotificationsPage() {
  const { profile } = await getSession();
  if (!profile) redirect("/login?next=/notifikasi");
  const notifications = await getNotifications(profile.id);
  const unread = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="container-page max-w-3xl pt-5 sm:pt-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold leading-tight text-navy sm:text-[30px]">Notifikasi</h1>
          <p className="mt-1 text-[13px] text-muted">
            {unread ? `${unread} notifikasi belum dibaca.` : "Semua notifikasi sudah dibaca."}
          </p>
        </div>
        {unread ? (
          <form action={markAllNotificationsRead}>
            <button type="submit" className={buttonStyles({ variant: "soft", size: "sm" })}>
              <CheckCheck className="h-4 w-4" /> Tandai semua dibaca
            </button>
          </form>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blueLight px-2.5 py-1.5 text-[11px] font-semibold text-primary">
          <Bell className="h-3.5 w-3.5" /> Dalam aplikasi
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-greenLight px-2.5 py-1.5 text-[11px] font-semibold text-green">
          <Mail className="h-3.5 w-3.5" /> Email kampus aktif
        </span>
      </div>

      <div className="mt-5 space-y-2.5">
        {notifications.length ? (
          notifications.map((notification) => {
            const style = NOTIFICATION_STYLE[notification.type] ?? NOTIFICATION_STYLE.system;
            return (
              <div
                key={notification.id}
                className={cn(
                  "relative rounded-xl border px-4 py-3.5",
                  toneClasses[style.tone],
                  notification.is_read && "opacity-75",
                )}
              >
                <div className="flex items-start gap-2">
                  {!notification.is_read ? (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-current" />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold leading-snug">{notification.title}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed opacity-90">{notification.body}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] opacity-75">
                      <span>{formatDateTimeWIB(notification.created_at)}</span>
                      {notification.href ? (
                        <Link href={notification.href} className="font-semibold underline underline-offset-2">
                          Buka
                        </Link>
                      ) : null}
                      {!notification.is_read ? (
                        <form action={markNotificationRead.bind(null, notification.id)}>
                          <button type="submit" className="font-semibold underline underline-offset-2">
                            Tandai dibaca
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <EmptyState
            icon={<Bell className="h-6 w-6" />}
            title="Belum ada notifikasi"
            description="Kabar tentang laporan, kecocokan barang, dan klaim akan muncul di sini."
            action={
              <Link href="/katalog" className={buttonStyles({ variant: "soft" })}>
                Jelajahi katalog
              </Link>
            }
          />
        )}
      </div>

      <div className="mt-4 rounded-xl bg-white px-4 py-3 text-[11px] leading-relaxed text-muted">
        Target notifikasi kecocokan maksimal 5 menit. Waktu pada data demo adalah simulasi. Notifikasi
        email dikirim ke alamat kampus terdaftar.
      </div>
    </div>
  );
}
