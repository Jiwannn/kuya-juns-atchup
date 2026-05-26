"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import CartSidebar from "@/components/CartSidebar";
import NotificationToast from "@/components/NotificationToast";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname?.startsWith("/auth");
  const isAdminPage = pathname?.startsWith("/admin");

  return (
    <div className="min-h-screen bg-stone-50">
      {!isAuthPage && !isAdminPage && <Navbar />}
      <div className="flex">
        <main className="flex-1">{children}</main>
        {!isAuthPage && !isAdminPage && <CartSidebar />}
      </div>
      <NotificationToast />
    </div>
  );
}