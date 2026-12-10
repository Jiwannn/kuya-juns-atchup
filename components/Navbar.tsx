"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, User, LogOut, Menu as MenuIcon, X, ChefHat } from "lucide-react";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import NotificationBell from "./NotificationBell";

const OWNER_EMAILS = ["febiemosura983@gmail.com", "superadmin@gmail.com"];

export default function Navbar() {
  const { data: session } = useSession();
  const { totalItems, toggleCart } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname() || "/";

  const email = session?.user?.email || "";
  const role = (session?.user as any)?.role;
  const isAdmin = role === "admin" || OWNER_EMAILS.includes(email);
  const isStaffOnly = !isAdmin && role === "staff";
  const isStaff = isAdmin || isStaffOnly;

  const links = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menu" },
    { href: "/catering", label: "Catering" },
    { href: "/about", label: "About" },
    // Show "My Orders" ONLY if the user is logged in AND is NOT Staff/Admin
    ...(session && !isStaff ? [{ href: "/orders", label: "My Orders" }] : []),
  ];

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  const panelHref = isAdmin ? "/admin" : "/admin/staff";
  const panelLabel = isAdmin ? "Admin" : "Staff";

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/auth/signin");
  };

  const CartButton = (
    <button onClick={toggleCart} className="relative" aria-label="Cart">
      <ShoppingCart className="w-6 h-6" />
      {totalItems > 0 && (
        <span className="absolute -top-2 -right-2 bg-[#c17817] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
          {totalItems}
        </span>
      )}
    </button>
  );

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

          {/* Desktop */}
          <div className="hidden md:flex items-center space-x-6">
            {links.map((l) => (
              <Link key={l.href} href={l.href}
                className={`py-1 border-b-2 transition ${isActive(l.href) ? "border-[#c17817] text-[#c17817]" : "border-transparent hover:text-[#c17817]"}`}>
                {l.label}
              </Link>
            ))}

            {isStaff && (
              <Link href={panelHref} className="flex items-center gap-1 bg-[#c17817] px-3 py-1 rounded-full text-sm">
                <ChefHat className="w-4 h-4" />{panelLabel}
              </Link>
            )}

            {CartButton}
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

          {/* Mobile controls */}
          <div className="flex items-center gap-3 md:hidden">
            {CartButton}
            <NotificationBell />
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Menu">
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[#5c3a2e]">
            <div className="flex flex-col space-y-3">
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setIsMobileMenuOpen(false)}
                  className={`transition ${isActive(l.href) ? "text-[#c17817] font-semibold" : "hover:text-[#c17817]"}`}>
                  {l.label}
                </Link>
              ))}

              {isStaff && (
                <Link href={panelHref} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-1 bg-[#c17817] px-3 py-1 rounded-full text-sm w-fit">
                  <ChefHat className="w-4 h-4" />{panelLabel}
                </Link>
              )}

              {session ? (
                <button onClick={handleLogout} className="text-left text-red-300">Sign Out ({session.user?.name})</button>
              ) : (
                <Link href="/auth/signin" onClick={() => setIsMobileMenuOpen(false)}>Sign In</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
