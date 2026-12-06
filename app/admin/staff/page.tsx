"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, ShoppingBag, MessageSquare, Calendar, Bell } from "lucide-react";
import StatCard from "@/components/admin/StatCard";
import RecentOrders from "@/components/admin/RecentOrders";

export default function StaffDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<any>(null);
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-PH", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Manila" }));
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setStats(d || {}))
      .catch(() => setStats({}));
  }, []);

  const loading = stats === null;
  const s = stats || {};
  const firstName = session?.user?.name?.split(" ")[0] || "Staff";

  const links = [
    { href: "/admin/orders", icon: ShoppingBag, title: "Orders", text: "Update status & payment" },
    { href: "/admin/catering", icon: Calendar, title: "Catering", text: "Review inquiries" },
    { href: "/admin/messages", icon: MessageSquare, title: "Messages", text: "Reply to customers" },
    { href: "/admin/notifications", icon: Bell, title: "Notifications", text: "Latest alerts" },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Welcome, {firstName} 👋</h1>
        <p className="text-stone-500">{today || "\u00A0"} · your tasks for today</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Pending Orders" value={s.pendingOrders ?? 0} icon={Clock} tone="amber" href="/admin/orders" loading={loading} />
        <StatCard label="Total Orders" value={s.totalOrders ?? 0} icon={ShoppingBag} tone="emerald" href="/admin/orders" loading={loading} />
        <StatCard label="New Messages" value={s.newMessages ?? 0} icon={MessageSquare} tone="blue" href="/admin/messages" loading={loading} />
        <StatCard label="New Catering" value={s.cateringInquiries ?? 0} icon={Calendar} tone="purple" href="/admin/catering" loading={loading} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><RecentOrders title="Orders needing attention (pending)" status="pending" /></div>
        <div>
          <h2 className="font-semibold text-stone-800 mb-3">Go to</h2>
          <div className="space-y-3">
            {links.map(({ href, icon: Icon, title, text }) => (
              <Link key={href} href={href} className="bg-white rounded-xl shadow-sm border border-stone-200 p-4 flex items-center gap-3 hover:shadow-md hover:bg-[#faf5ef] transition">
                <span className="p-3 rounded-full bg-[#f5e6d3] text-[#c17817]"><Icon className="w-5 h-5" /></span>
                <span><span className="block font-semibold text-stone-800">{title}</span><span className="block text-sm text-stone-500">{text}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}