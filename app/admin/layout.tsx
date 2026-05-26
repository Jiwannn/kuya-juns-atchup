"use client";

import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  ChefHat, 
  Package, 
  ShoppingBag, 
  Calendar, 
  Home, 
  Settings,
  Wallet,
  Users,
  MessageSquare,
  BarChart,
  Phone,
  Star,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdminPage = pathname?.startsWith('/admin');

  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated" && isAdminPage) {
      router.push("/auth/signin");
      return;
    }

    const userEmail = session?.user?.email;
    const userRole = (session?.user as any)?.role;
    const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';
    
    if (status === "authenticated" && !isAdmin && isAdminPage) {
      router.push("/");
      return;
    }
  }, [status, session, router, isAdminPage]);

  if (!isAdminPage) {
    return <>{children}</>;
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-stone-600">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  if (!session || !isAdmin) {
    return null;
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: BarChart },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/admin/catering", label: "Catering", icon: Calendar },
    { href: "/admin/messages", label: "Messages", icon: MessageSquare },
    { href: "/admin/reviews", label: "Reviews", icon: Star },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/settings/payments", label: "Payments", icon: Wallet },
    { href: "/admin/settings/contact", label: "Contact", icon: Phone },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#2d1810] text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <ChefHat className="w-8 h-8 text-[#c17817]" />
          <span className="font-bold">Admin</span>
        </div>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full bg-[#2d1810] text-white z-50 transition-all duration-300
        ${sidebarOpen ? 'w-64' : 'w-20'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="p-4 border-b border-[#5c3a2e] flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3 min-w-0">
            <ChefHat className="w-8 h-8 text-[#c17817] flex-shrink-0" />
            {sidebarOpen && (
              <div className="truncate">
                <h1 className="font-bold text-sm">Kuya Jun's</h1>
                <p className="text-xs text-stone-400">Admin Panel</p>
              </div>
            )}
          </Link>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:block text-stone-400 hover:text-white"
          >
            {sidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-2 space-y-1 overflow-y-auto h-[calc(100%-200px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200
                  ${isActive 
                    ? 'bg-[#c17817] text-white shadow-lg' 
                    : 'text-stone-300 hover:bg-[#5c3a2e] hover:text-white'
                  }
                `}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#5c3a2e]">
          <Link
            href="/"
            className={`
              flex items-center gap-3 text-stone-400 hover:text-white transition
              ${!sidebarOpen && 'justify-center'}
            `}
          >
            <Home className="w-5 h-5" />
            {sidebarOpen && <span>Back to Store</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`
        transition-all duration-300 pt-4 lg:pt-0
        ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}
      `}>
        {/* Top Bar */}
        <div className="bg-white border-b border-stone-200 px-6 py-3 hidden lg:flex items-center justify-end">
          <div className="flex items-center gap-4">
            <span className="text-sm text-stone-600">
              Welcome, <span className="font-semibold">{session.user?.name}</span>
            </span>
          </div>
        </div>
        
        {/* Page Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}