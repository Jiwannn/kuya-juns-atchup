import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "react-hot-toast";
import AppShell from "@/components/AppShell";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Kuya Jun's Atchup Sabaw Eatery", template: "%s | Kuya Jun's" },
  description: "Affordable and delicious packed meals, food trays and catering - Atchup Sabaw since 2010.",
  openGraph: {
    title: "Kuya Jun's Atchup Sabaw Eatery",
    description: "Affordable and delicious packed meals and food trays",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2d1810",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <AppShell>{children}</AppShell>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { borderRadius: "0.75rem", background: "#fff", color: "#2d1810", border: "1px solid #f5e6d3" },
              success: { iconTheme: { primary: "#c17817", secondary: "#fff" } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}