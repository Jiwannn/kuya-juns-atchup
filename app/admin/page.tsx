"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShoppingBag, Clock, MessageSquare, Calendar, Banknote, Plus, BarChart3, Bell } from "lucide-react";
import StatCard from "@/components/admin/StatCard";
import RecentOrders from "@/components/admin/RecentOrders";

const peso = (n: any) => `₱${Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

export default function AdminDashboard() {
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
  const firstName = session?.user?.name?.split(" ")[0] || "Admin";

  const actions = [
    { href: "/admin/products/new", icon: Plus, title: "Add Product", text: "Create menu item", tone: "bg-emerald-100 text-emerald-600" },
    { href: "/admin/orders", icon: ShoppingBag, title: "Manage Orders", text: "View and update", tone: "bg-amber-100 text-amber-600" },
    { href: "/admin/reports", icon: BarChart3, title: "Sales Report", text: "Daily summary", tone: "bg-[#f5e6d3] text-[#c17817]" },
    { href: "/admin/notifications", icon: Bell, title: "Notifications", text: "View all alerts", tone: "bg-blue-100 text-blue-600" },
  ];

  return (
    <div>
      <div className="mb-6">
        {/* WAVING HAND ANIMATION */}
        <h1 className="text-3xl font-bold text-stone-800 flex items-center gap-2">
          Welcome back, {firstName} 
          <span className="animate-wave origin-bottom-right inline-block text-3xl">👋</span>
        </h1>
        <p className="text-stone-500">{today || "\u00A0"} · here's how the eatery is doing</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-4">
        <StatCard label="Today's Revenue" value={peso(s.todayRevenue)} icon={Banknote} tone="accent" href="/admin/reports" loading={loading} />
        <StatCard label="Pending Orders" value={s.pendingOrders ?? 0} icon={Clock} tone="amber" href="/admin/orders" loading={loading} />
        <StatCard label="Total Orders" value={s.totalOrders ?? 0} icon={ShoppingBag} tone="emerald" href="/admin/orders" loading={loading} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        <StatCard label="Products" value={s.totalProducts ?? 0} icon={Package} tone="purple" href="/admin/products" loading={loading} />
        <StatCard label="New Messages" value={s.newMessages ?? 0} icon={MessageSquare} tone="blue" href="/admin/messages" loading={loading} />
        <StatCard label="New Catering Inquiries" value={s.cateringInquiries ?? 0} icon={Calendar} tone="purple" href="/admin/catering" loading={loading} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><RecentOrders title="Recent Orders" /></div>
        <div>
          <h2 className="font-semibold text-stone-800 mb-3">Quick Actions</h2>
          <div className="space-y-3">
            {actions.map(({ href, icon: Icon, title, text, tone }) => (
              <Link key={href} href={href} className="bg-white rounded-xl shadow-sm border border-stone-200 p-4 flex items-center gap-3 hover:shadow-md hover:bg-[#faf5ef] transition">
                <span className={`p-3 rounded-full ${tone}`}><Icon className="w-5 h-5" /></span>
                <span><span className="block font-semibold text-stone-800">{title}</span><span className="block text-sm text-stone-500">{text}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}