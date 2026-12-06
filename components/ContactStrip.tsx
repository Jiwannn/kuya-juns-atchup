"use client";

import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { useContactSettings } from "@/lib/useContactSettings";

export default function ContactStrip() {
  const c = useContactSettings();
  const items = [
    { icon: Phone, label: "Call or text", value: c.phone },
    { icon: Mail, label: "Email us", value: c.email },
    { icon: MapPin, label: "Where to order", value: c.address },
    { icon: Clock, label: "Open hours", value: c.business_hours },
  ];
  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">
        <div className="bg-[#f5e6d3] rounded-2xl p-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <span className="bg-white w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                <Icon className="w-5 h-5 text-[#2d1810]" />
              </span>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wide text-stone-500">{label}</p>
                <p className="text-stone-800 font-medium break-words">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}