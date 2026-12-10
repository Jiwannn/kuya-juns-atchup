"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSidebar from "@/components/CartSidebar";
import NotificationToast from "@/components/NotificationToast";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // ADDED: pathname === "/privacy" so the navbar/footer hide on the privacy page
  const isAuthPage = pathname?.startsWith("/auth") || pathname === "/privacy";
  const isAdminPage = pathname?.startsWith("/admin") || false;
  
  // Show navbar/cart on all non-auth, non-admin pages
  const showChrome = !isAuthPage && !isAdminPage;

  // Hide the footer on specific pages
  const hideFooter =
    isAuthPage ||
    isAdminPage ||
    pathname === "/checkout" ||
    pathname === "/menu" ||
    pathname === "/catering" ||
    pathname === "/about";

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      {showChrome && <Navbar />}
      
      <div className="flex flex-1">
        <main className="flex-1 min-w-0">{children}</main>
        {showChrome && <CartSidebar />}
      </div>
      
      {/* Only show footer if it's not hidden */}
      {!hideFooter && <Footer />}
      
      <NotificationToast />
    </div>
  );
}