"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShoppingBag, Users, MessageSquare, Bell, Plus } from "lucide-react";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalProducts: 0,
    newMessages: 0,
    cateringInquiries: 0
  });

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
    
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/admin/stats");
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };

    if (isAdmin) {
      fetchStats();
    }
  }, [session, status, router, isAdmin]);

  if (status === "loading") {
    return <div className="flex justify-center items-center min-h-screen"><div className="loading-spinner"></div></div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-stone-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="section-title">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="card p-6 border-l-4 border-[#c17817]">
          <div className="flex items-center justify-between">
            <div><p className="text-stone-500 text-sm">Total Orders</p><p className="text-2xl font-bold">{stats.totalOrders}</p></div>
            <ShoppingBag className="w-8 h-8 text-[#c17817]" />
          </div>
        </div>
        <div className="card p-6 border-l-4 border-amber-500">
          <div className="flex items-center justify-between">
            <div><p className="text-stone-500 text-sm">Pending Orders</p><p className="text-2xl font-bold">{stats.pendingOrders}</p></div>
            <Package className="w-8 h-8 text-amber-500" />
          </div>
        </div>
        <div className="card p-6 border-l-4 border-emerald-600">
          <div className="flex items-center justify-between">
            <div><p className="text-stone-500 text-sm">Products</p><p className="text-2xl font-bold">{stats.totalProducts}</p></div>
            <Package className="w-8 h-8 text-emerald-600" />
          </div>
        </div>
        <div className="card p-6 border-l-4 border-blue-600">
          <div className="flex items-center justify-between">
            <div><p className="text-stone-500 text-sm">New Messages</p><p className="text-2xl font-bold">{stats.newMessages}</p></div>
            <MessageSquare className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="card p-6 border-l-4 border-purple-600">
          <div className="flex items-center justify-between">
            <div><p className="text-stone-500 text-sm">Catering</p><p className="text-2xl font-bold">{stats.cateringInquiries}</p></div>
            <Users className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/admin/products/new" className="card p-4 flex items-center gap-3">
          <div className="bg-emerald-100 p-3 rounded-full"><Plus className="w-6 h-6 text-emerald-600" /></div>
          <div><h3 className="font-semibold">Add Product</h3><p className="text-sm text-stone-500">Create menu item</p></div>
        </Link>
        <Link href="/admin/orders" className="card p-4 flex items-center gap-3">
          <div className="bg-amber-100 p-3 rounded-full"><ShoppingBag className="w-6 h-6 text-amber-600" /></div>
          <div><h3 className="font-semibold">Manage Orders</h3><p className="text-sm text-stone-500">View and update</p></div>
        </Link>
        <Link href="/admin/catering" className="card p-4 flex items-center gap-3">
          <div className="bg-purple-100 p-3 rounded-full"><Users className="w-6 h-6 text-purple-600" /></div>
          <div><h3 className="font-semibold">Catering</h3><p className="text-sm text-stone-500">View inquiries</p></div>
        </Link>
        <Link href="/admin/notifications" className="card p-4 flex items-center gap-3">
          <div className="bg-blue-100 p-3 rounded-full"><Bell className="w-6 h-6 text-blue-600" /></div>
          <div><h3 className="font-semibold">Notifications</h3><p className="text-sm text-stone-500">View all alerts</p></div>
        </Link>
      </div>
    </div>
  );
}