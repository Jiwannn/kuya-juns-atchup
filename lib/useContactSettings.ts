"use client";

import { useEffect, useState } from "react";

export interface ContactSettings {
  phone: string; email: string; address: string; business_hours: string;
  facebook: string; instagram: string; twitter: string;
}

const FALLBACK: ContactSettings = {
  phone: "0938 585 9744",
  email: "febiemosura983@gmail.com",
  address: "Available on FoodPanda & GrabFood",
  business_hours: "Monday - Sunday, 9:00 AM - 9:00 PM",
  facebook: "#", instagram: "#", twitter: "#",
};

/** Reads the contact info the admin saved in Settings; falls back to defaults. */
export function useContactSettings() {
  const [settings, setSettings] = useState<ContactSettings>(FALLBACK);
  useEffect(() => {
    fetch("/api/admin/contact-settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.phone) setSettings({ ...FALLBACK, ...d }); })
      .catch(() => {});
  }, []);
  return settings;
}