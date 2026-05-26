"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bell, CheckCheck, Package, MessageSquare, Calendar, ChevronRight, RefreshCw, AlertCircle } from "lucide-react";

interface Notification { id: number; type: string; title: string; message: string; is_read: boolean; reference_id: number; created_at: string; }

export default function AdminNotifications() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('unread');

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.push("/auth/signin"); return; }
    if (!isAdmin) { router.push("/"); return; }
    fetchNotifications();
  }, [session, status, router, filter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true); setError(null);
      const url = filter === 'unread' ? '/api/notifications' : '/api/notifications?all=true';
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch notifications");
      const data = await response.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) { console.error("Error fetching notifications:", error); setError("Failed to load notifications"); }
    finally { setLoading(false); }
  };

  const markAsRead = async (id: number) => {
    try {
      await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (error) { console.error("Error marking notification as read:", error); }
  };

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
    await Promise.all(unreadIds.map(id => markAsRead(id)));
    fetchNotifications();
  };

  const getNotificationIcon = (type: string) => {
    switch(type) {
      case 'new_order': return <Package className="w-5 h-5 text-blue-600" />;
      case 'contact': return <MessageSquare className="w-5 h-5 text-emerald-600" />;
      case 'catering': return <Calendar className="w-5 h-5 text-purple-600" />;
      default: return <Bell className="w-5 h-5 text-stone-600" />;
    }
  };

  const getNotificationLink = (notification: Notification) => {
    switch(notification.type) {
      case 'new_order': return `/admin/orders/${notification.reference_id}`;
      case 'contact': return `/admin/messages`;
      case 'catering': return `/admin/catering`;
      default: return '#';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString); const now = new Date();
    const diffMins = Math.floor((now.getTime() - date.getTime()) / 60000);
    const diffHours = Math.floor(diffMins / 60); const diffDays = Math.floor(diffHours / 24);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (status === "loading" || loading) return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner"></div></div>;
  if (!session || !isAdmin) return <div className="min-h-screen flex items-center justify-center"><div className="text-center max-w-md p-8 card"><h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1><p className="text-stone-600">Only administrators can view notifications.</p><Link href="/" className="inline-block mt-4 btn-primary">Go to Home</Link></div></div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-3xl font-bold text-stone-800">Notifications</h1><p className="text-stone-500 mt-1">Stay updated with your restaurant activity</p></div>
        <div className="flex gap-2">
          <button onClick={fetchNotifications} className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition flex items-center gap-2"><RefreshCw className="w-4 h-4" />Refresh</button>
          {notifications.some(n => !n.is_read) && <button onClick={markAllAsRead} className="px-4 py-2 bg-[#f5e6d3] text-[#2d1810] rounded-lg hover:bg-[#e8d5b8] transition flex items-center gap-2"><CheckCheck className="w-4 h-4" />Mark all read</button>}
        </div>
      </div>
      <div className="flex gap-2 mb-6">
        <button onClick={() => setFilter('unread')} className={`px-4 py-2 rounded-lg transition ${filter === 'unread' ? 'bg-[#c17817] text-white' : 'bg-stone-100 hover:bg-stone-200'}`}>Unread</button>
        <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg transition ${filter === 'all' ? 'bg-[#c17817] text-white' : 'bg-stone-100 hover:bg-stone-200'}`}>All</button>
      </div>
      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-red-700">{error}</p></div>}
      {notifications.length === 0 ? (
        <div className="card p-12 text-center"><Bell className="w-16 h-16 text-stone-300 mx-auto mb-4" /><h3 className="text-xl font-bold text-stone-800 mb-2">No notifications</h3><p className="text-stone-500">{filter === 'unread' ? 'No unread notifications' : 'No notifications'}</p></div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <Link key={notification.id} href={getNotificationLink(notification)} onClick={() => { if (!notification.is_read) markAsRead(notification.id); }} className={`block card p-4 hover:shadow-lg transition ${!notification.is_read ? 'border-l-4 border-[#c17817]' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${!notification.is_read ? 'bg-[#f5e6d3]' : 'bg-stone-100'}`}>{getNotificationIcon(notification.type)}</div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1"><h4 className="font-semibold text-stone-800">{notification.title}</h4><span className="text-xs text-stone-400">{formatTime(notification.created_at)}</span></div>
                  <p className="text-sm text-stone-600 mb-2">{notification.message}</p>
                  <div className="flex items-center gap-2 text-xs">
                    {!notification.is_read && <span className="badge badge-warning">New</span>}
                    <span className="text-stone-400 flex items-center gap-1">View details<ChevronRight className="w-3 h-3" /></span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}