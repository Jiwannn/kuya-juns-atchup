"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Bell, CheckCheck } from "lucide-react";
import { useNotifications } from "@/context/NotificationContext";

const OWNER_EMAILS = ["febiemosura983@gmail.com", "superadmin@gmail.com"];

// age_seconds comes from the database, so the time is right in every timezone
function timeAgo(secs?: number) {
  const mins = Math.floor((secs || 0) / 60);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationBell() {
  const { data: session } = useSession();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const role = (session?.user as any)?.role;
  const isStaff = role === "admin" || role === "staff" || OWNER_EMAILS.includes(session?.user?.email || "");

  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!session) return null;

  const linkFor = (n: any) => {
    if (!isStaff) return n.reference_id ? `/orders/${n.reference_id}/receipt` : "/orders";
    switch (n.type) {
      case "new_order": return `/admin/orders/${n.reference_id}`;
      case "contact": return "/admin/messages";
      case "catering": return "/admin/catering";
      case "new_review": return role === "staff" ? "/admin/notifications" : "/admin/reviews";
      default: return "/admin/notifications";
    }
  };

  const onClick = async (n: any) => {
    setOpen(false);
    await markAsRead(n.id);
    router.push(linkFor(n));
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="relative p-1" aria-label="Notifications">
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-80 max-w-[90vw] bg-white text-stone-800 rounded-xl shadow-2xl border border-stone-200 z-50 overflow-hidden">
          <div className="flex justify-between items-center px-4 py-3 border-b bg-stone-50">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="text-xs text-[#c17817] flex items-center gap-1 hover:underline">
                <CheckCheck className="w-4 h-4" />Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-stone-500 text-sm">
                <Bell className="w-8 h-8 mx-auto mb-2 text-stone-300" />No new notifications
              </div>
            ) : notifications.slice(0, 15).map((n) => (
              <button key={n.id} onClick={() => onClick(n)} className="w-full text-left px-4 py-3 border-b hover:bg-orange-50 flex gap-3">
                <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${n.is_read ? "bg-stone-300" : "bg-[#c17817]"}`} />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{n.title}</span>
                  <span className="block text-xs text-stone-600">{n.message}</span>
                  <span className="block text-xs text-stone-400 mt-1">{timeAgo(n.age_seconds)}</span>
                </span>
              </button>
            ))}
          </div>
          <button onClick={() => { setOpen(false); router.push(isStaff ? "/admin/notifications" : "/orders"); }}
            className="w-full py-2 text-sm text-[#c17817] hover:bg-stone-50">
            {isStaff ? "View all notifications" : "View my orders"}
          </button>
        </div>
      )}
    </div>
  );
}