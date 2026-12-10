"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  ChefHat, Package, ShoppingBag, Calendar, Home, Settings, Users, MessageSquare, BarChart,
  Star, Bell, ChevronLeft, ChevronRight, ChevronDown, LogOut, Menu, X,
} from "lucide-react";
import { useNotifications } from "@/context/NotificationContext";

const OWNER_EMAILS = ["febiemosura983@gmail.com", "superadmin@gmail.com"];

const adminNav = [
  { href: "/admin", label: "Dashboard", icon: BarChart, group: "Operations" },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, group: "Operations" },
  { href: "/admin/catering", label: "Catering", icon: Calendar, group: "Operations" },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare, group: "Operations" },
  { href: "/admin/notifications", label: "Notifications", icon: Bell, group: "Operations" },
  { href: "/admin/products", label: "Products", icon: Package, group: "Management" },
  { href: "/admin/reviews", label: "Reviews", icon: Star, group: "Management" },
  { href: "/admin/reports", label: "Reports", icon: BarChart, group: "Management" },
  { href: "/admin/users", label: "Users", icon: Users, group: "Management" },
  { href: "/admin/settings", label: "Settings", icon: Settings, group: "Management" },
];

const staffNav = [
  { href: "/admin/staff", label: "Dashboard", icon: BarChart, group: "Operations" },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, group: "Operations" },
  { href: "/admin/catering", label: "Catering", icon: Calendar, group: "Operations" },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare, group: "Operations" },
  { href: "/admin/notifications", label: "Notifications", icon: Bell, group: "Operations" },
];

const STAFF_PATHS = staffNav.map((n) => n.href);
const staffAllowed = (p: string) => STAFF_PATHS.some((a) => p === a || p.startsWith(a + "/"));

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const { unreadCount } = useNotifications();
  const router = useRouter();
  const pathname = usePathname() || "";

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const email = session?.user?.email || "";
  const role = (session?.user as any)?.role as string | undefined;
  const isOwner = OWNER_EMAILS.includes(email);
  const isAdmin = role === "admin" || isOwner;
  const isStaff = isAdmin || role === "staff";
  const roleLabel = isOwner ? "Owner" : isAdmin ? "Admin" : "Staff";
  const staffBlocked = isStaff && !isAdmin && !staffAllowed(pathname); // staff may not open admin-only pages

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") { router.push("/auth/signin"); return; }
    if (status === "authenticated" && !isStaff) { router.push("/"); return; }
    if (staffBlocked) router.replace("/admin/staff");
  }, [status, isStaff, staffBlocked, router]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (status === "loading" || staffBlocked) {
    return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner" /></div>;
  }
  if (!session || !isStaff) {
    return <div className="p-10 text-center text-red-600 font-bold">Access Denied.</div>;
  }

  const navItems = isAdmin ? adminNav : staffNav;
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/"));
  const homeHref = isAdmin ? "/admin" : "/admin/staff";
  const initial = (session.user?.name || email || "U").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 w-full bg-[#2d1810] text-white px-4 h-16 flex items-center justify-between z-50">
        <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">{mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}</button>
        <span className="font-bold flex items-center gap-2"><ChefHat className="w-6 h-6 text-[#c17817]" />{isAdmin ? "Admin" : "Staff"}</span>
        <button onClick={() => signOut({ callbackUrl: "/auth/signin" })} aria-label="Sign out"><LogOut className="w-5 h-5" /></button>
      </div>
      {mobileOpen && <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full bg-[#2d1810] text-white z-50 transition-all duration-300 ${sidebarOpen ? "w-64" : "w-20"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="px-4 border-b border-[#5c3a2e] flex items-center justify-between h-16">
          <Link href={homeHref} className="flex items-center gap-3 min-w-0">
            <ChefHat className="w-8 h-8 text-[#c17817] flex-shrink-0" />
            {sidebarOpen && <div className="truncate"><h1 className="font-bold text-sm">Kuya Jun's</h1><p className="text-xs text-stone-400">{isAdmin ? "Admin Panel" : "Staff Panel"}</p></div>}
          </Link>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden lg:block text-stone-400 hover:text-white">{sidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}</button>
        </div>

        <nav className="p-2 overflow-y-auto h-[calc(100%-8rem)]">
          {navItems.map((item, i) => {
            const Icon = item.icon;
            const showGroup = isAdmin && (i === 0 || navItems[i - 1].group !== item.group);
            const badge = item.href === "/admin/notifications" && unreadCount > 0 ? unreadCount : 0;
            return (
              <div key={item.href}>
                {showGroup && (sidebarOpen
                  ? <p className="px-3 pt-4 pb-1 text-[11px] uppercase tracking-wider text-stone-500">{item.group}</p>
                  : i > 0 && <div className="my-2 border-t border-[#5c3a2e]" />)}
                <Link href={item.href} onClick={() => setMobileOpen(false)} title={!sidebarOpen ? item.label : undefined}
                  className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all duration-200 ${isActive(item.href) ? "bg-[#c17817] text-white shadow" : "text-stone-300 hover:bg-[#5c3a2e] hover:text-white"}`}>
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && <span className="flex-1">{item.label}</span>}
                  {badge > 0 && <span className={`bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center ${!sidebarOpen ? "absolute -top-1 -right-1" : ""}`}>{badge > 9 ? "9+" : badge}</span>}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#5c3a2e]">
          <Link href="/" className={`flex items-center gap-3 text-stone-400 hover:text-white transition ${!sidebarOpen && "justify-center"}`}>
            <Home className="w-5 h-5 flex-shrink-0" />{sidebarOpen && <span>Back to Store</span>}
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className={`flex-1 min-w-0 transition-all duration-300 pt-16 lg:pt-0 ${sidebarOpen ? "lg:ml-64" : "lg:ml-20"}`}>
        <div className="bg-white border-b border-stone-200 px-6 h-16 hidden lg:flex items-center justify-between sticky top-0 z-30">
          <h2 className="font-semibold text-stone-800">{isAdmin ? "Admin Portal" : "Staff Portal"}</h2>
          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-3 hover:bg-stone-50 rounded-lg px-3 py-1.5">
              <span className="w-9 h-9 rounded-full bg-[#c17817] text-white flex items-center justify-center font-semibold">{initial}</span>
              <span className="text-left leading-tight"><span className="block text-sm font-semibold text-stone-800">{session.user?.name || "User"}</span><span className="block text-xs text-[#c17817]">{roleLabel}</span></span>
              <ChevronDown className="w-4 h-4 text-stone-500" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white border border-stone-200 rounded-xl shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b bg-stone-50"><p className="font-semibold text-stone-800 truncate">{session.user?.name}</p><p className="text-xs text-stone-500 truncate">{email}</p></div>
                <Link href="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-stone-50"><Home className="w-4 h-4" />Back to Store</Link>
                <button onClick={() => signOut({ callbackUrl: "/auth/signin" })} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"><LogOut className="w-4 h-4" />Sign out</button>
              </div>
            )}
          </div>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
