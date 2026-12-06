"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, User, LogOut, Menu as MenuIcon, ChefHat } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const { data: session } = useSession();
  const { totalItems, toggleCart } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
  const isStaff = isAdmin || userRole === "staff";
  
  const panelLabel = isAdmin ? "Admin Panel" : "Staff Panel";
  const panelHref = isAdmin ? "/admin" : "/admin/staff";

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/auth/signin");
  };

  return (
    <nav className="bg-[#2d1810] text-white shadow-lg sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-[#c17817] rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">KJ</span>
            </div>
            <div className="hidden md:block">
              <h1 className="text-xl font-bold">Kuya Jun's Atchup</h1>
              <p className="text-xs text-stone-300">Sabaw Eatery</p>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="hover:text-[#c17817] transition">Home</Link>
            <Link href="/menu" className="hover:text-[#c17817] transition">Menu</Link>
            <Link href="/catering" className="hover:text-[#c17817] transition">Catering</Link>
            
            {/* Changed to /#contact */}
            <Link href="/#contact" className="hover:text-[#c17817] transition">Contact</Link>

            {session && isStaff && (
              <Link href={panelHref} className="flex items-center gap-1 bg-[#c17817] px-3 py-1 rounded-full text-sm font-semibold hover:bg-[#a06815] transition">
                <ChefHat className="w-4 h-4" />
                {panelLabel}
              </Link>
            )}

            <button onClick={toggleCart} className="relative">
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#c17817] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </button>

            <NotificationBell />

            {session ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  <span className="text-sm">{session.user?.name}</span>
                </div>
                <button onClick={handleLogout} className="bg-[#5c3a2e] p-2 rounded-full hover:bg-[#a83316] transition" title="Sign Out">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link href="/auth/signin" className="bg-[#c17817] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#a06815] transition">
                Sign In
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3 md:hidden">
            <button onClick={toggleCart} className="relative">
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#c17817] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </button>
            <NotificationBell />
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              <MenuIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[#5c3a2e]">
            <div className="flex flex-col space-y-3">
              <Link href="/" className="hover:text-[#c17817] transition" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              <Link href="/menu" className="hover:text-[#c17817] transition" onClick={() => setIsMobileMenuOpen(false)}>Menu</Link>
              <Link href="/catering" className="hover:text-[#c17817] transition" onClick={() => setIsMobileMenuOpen(false)}>Catering</Link>
              
              {/* Changed to /#contact */}
              <Link href="/#contact" className="hover:text-[#c17817] transition" onClick={() => setIsMobileMenuOpen(false)}>Contact</Link>

              {session && isStaff && (
                <Link href={panelHref} className="flex items-center gap-1 bg-[#c17817] px-3 py-1 rounded-full text-sm font-semibold w-fit" onClick={() => setIsMobileMenuOpen(false)}>
                  <ChefHat className="w-4 h-4" />
                  {panelLabel}
                </Link>
              )}

              {session ? (
                <button onClick={handleLogout} className="text-left text-red-400">Sign Out</button>
              ) : (
                <Link href="/auth/signin">Sign In</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}