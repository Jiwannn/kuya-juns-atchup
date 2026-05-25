import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import Navbar from "@/components/Navbar";
import CartSidebar from "@/components/CartSidebar";
import NotificationToast from "@/components/NotificationToast";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Kuya Jun's Atchup Sabaw Eatery",
  description: "Affordable and delicious packed meals and food trays",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-stone-50">
            <Navbar />
            <div className="flex">
              <main className="flex-1">{children}</main>
              <CartSidebar />
            </div>
            <NotificationToast />
            <Toaster position="top-right" />
          </div>
        </Providers>
      </body>
    </html>
  );
}