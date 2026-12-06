"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";

export default function AdminNotifications() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
  const isStaff = isAdmin || userRole === "staff";

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/auth/signin"); return; }
    if (status === "authenticated" && !isStaff) { router.push("/"); return; }
    
    fetch("/api/notifications").then(res => res.json()).then(data => setNotifications(data));
  }, [status, isStaff, router]);

  if (!isStaff) return <div>Access Denied</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Notifications</h1>
      <div className="space-y-3">
        {notifications.map((n) => (
          <div key={n.id} className="card p-4 flex items-start gap-3">
            <Bell className="w-5 h-5 text-[#c17817] mt-1" />
            <div>
              <p className="font-semibold">{n.title}</p>
              <p className="text-sm text-stone-600">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}