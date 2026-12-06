"use client";

import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import CartSidebar from "./CartSidebar";
import Footer from "./Footer";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const isAuthPage = pathname?.startsWith("/auth/") || false;
  const isAdminPage = pathname === "/admin" || pathname?.startsWith("/admin/") || false;
  const isDashboardPage = pathname === "/dashboard" || pathname?.startsWith("/dashboard/") || false;
  
  // Add any page here where you DON'T want the footer
  const hideFooter = isAuthPage || isAdminPage || pathname === "/checkout"; 

  const showNavbar = !isAuthPage && !isAdminPage && !isDashboardPage && !!session;

  if (!mounted) return null;

  if (isAdminPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen">
      {showNavbar && <Navbar />}
      
      <div className={`flex-1 ${showNavbar ? "flex" : "w-full"} overflow-x-hidden`}>
        <main className="flex-1 w-full max-w-full overflow-x-hidden">
          {children}
        </main>
        {showNavbar && <CartSidebar />}
      </div>

      {!hideFooter && <Footer />}
    </div>
  );
}