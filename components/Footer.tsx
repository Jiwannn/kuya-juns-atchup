"use client";

import Link from "next/link";
import { Facebook, Instagram, Twitter } from "lucide-react";
import { useContactSettings } from "@/lib/useContactSettings";

export default function Footer() {
  const c = useContactSettings();
  const socials = [
    { href: c.facebook, icon: Facebook, label: "Facebook" },
    { href: c.instagram, icon: Instagram, label: "Instagram" },
    { href: c.twitter, icon: Twitter, label: "Twitter" },
  ];
  
  return (
    <footer className="bg-[#2d1810] text-stone-300 mt-auto">
      {/* Reduced padding from py-10 to py-8 */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-md font-semibold text-white mb-2">Kuya Jun's Atchup</h3>
            <p className="text-xs text-stone-400 leading-relaxed">
              Serving delicious and affordable Atchup Sabaw meals since 2010.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-2">Quick Links</h4>
            <ul className="space-y-1.5 text-xs">
              {[
                ["/menu", "Menu"], 
                ["/catering", "Catering"], 
                ["/about", "About Us"], 
                ["/#contact", "Contact"], 
                ["/orders", "My Orders"]
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-stone-400 hover:text-[#c17817] transition">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-2">Contact Info</h4>
            <ul className="space-y-1.5 text-xs text-stone-400">
              <li>{c.phone}</li>
              <li className="break-words">{c.email}</li>
              <li>{c.address}</li>
              <li>{c.business_hours}</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-2">Follow Us</h4>
            <div className="flex gap-2">
              {socials.map(({ href, icon: Icon, label }) => (
                <a key={label} href={href || "#"} aria-label={label} target={href && href !== "#" ? "_blank" : undefined} rel="noopener noreferrer"
                   className="w-8 h-8 rounded-full bg-[#5c3a2e] flex items-center justify-center text-stone-200 hover:bg-[#c17817] hover:text-white transition">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Reduced margin-top and padding-top */}
        <div className="border-t border-[#5c3a2e] mt-6 pt-4 text-center text-xs text-stone-500">
          <p>&copy; {new Date().getFullYear()} Kuya Jun's Atchup Sabaw Eatery. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}