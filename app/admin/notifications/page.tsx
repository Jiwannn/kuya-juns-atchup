"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bell, Package, MessageSquare, Calendar, Star, CheckCheck } from "lucide-react";
import { useNotifications } from "@/context/NotificationContext";

function timeAgo(secs?: number) {
  const mins = Math.floor((secs || 0) / 60);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const ICONS: Record<string, any> = { new_order: Package, contact: MessageSquare, catering: Calendar, new_review: Star };

export default function AdminNotifications() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [list, setList] = useState<any[]>([]);
  const [filter, setFilter] = useState<"unread" | "all">("all");
  const [loading, setLoading] = useState(true);

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
  const isStaff = isAdmin || userRole === "staff";

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications?all=true", { cache: "no-store" });
      const data = await res.json();
      setList(Array.isArray(data) ? data : []);
    } catch { /* keep old list */ } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") { router.push("/auth/signin"); return; }
    if (!isStaff) { router.push("/"); return; }
    load();
  }, [status, isStaff, router, load, unreadCount]); // reloads whenever the live count changes

  const linkFor = (n: any) => {
    switch (n.type) {
      case "new_order": return `/admin/orders/${n.reference_id}`;
      case "contact": return "/admin/messages";
      case "catering": return "/admin/catering";
      case "new_review": return isAdmin ? "/admin/reviews" : "/admin/notifications";
      default: return "/admin/notifications";
    }
  };

  const open = async (n: any) => {
    if (!n.is_read) { await markAsRead(n.id); setList((l) => l.map((x) => (x.id === n.id ? { ...x, is_read: true } : x))); }
  };

  if (status === "loading" || loading) return <div className="p-10"><div className="loading-spinner" /></div>;
  if (!isStaff) return <div className="p-10 text-red-600 font-bold">Access Denied</div>;

  const shown = filter === "unread" ? list.filter((n) => !n.is_read) : list;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Notifications</h1>
          <p className="text-stone-500">{unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={async () => { await markAllAsRead(); load(); }} className="btn-secondary btn-sm"><CheckCheck className="w-4 h-4" />Mark all read</button>
        )}
      </div>

      <div className="flex gap-2 mb-6">
        {(["all", "unread"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg ${filter === f ? "bg-[#c17817] text-white" : "bg-stone-100"}`}>{f === "all" ? "All" : "Unread"}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="card p-12 text-center text-stone-500"><Bell className="w-12 h-12 mx-auto mb-3 text-stone-300" />No notifications</div>
      ) : (
        <div className="space-y-3">
          {shown.map((n) => {
            const Icon = ICONS[n.type] || Bell;
            return (
              <Link key={n.id} href={linkFor(n)} onClick={() => open(n)}
                className={`card p-4 flex items-start gap-3 ${!n.is_read ? "border-l-4 !border-l-[#c17817] bg-[#faf5ef]" : ""}`}>
                <span className="bg-[#f5e6d3] p-2 rounded-full"><Icon className="w-5 h-5 text-[#c17817]" /></span>
                <div className="flex-1">
                  <div className="flex justify-between gap-2">
                    <p className="font-semibold">{n.title}</p>
                    <span className="text-xs text-stone-400 whitespace-nowrap">{timeAgo(n.age_seconds)}</span>
                  </div>
                  <p className="text-sm text-stone-600">{n.message}</p>
                  {!n.is_read && <span className="badge badge-warning mt-2">New</span>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}