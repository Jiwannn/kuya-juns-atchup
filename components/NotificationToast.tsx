"use client";

import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import { useNotifications } from "@/context/NotificationContext";

const EMOJI: Record<string, string> = {
  new_order: "🛒", contact: "✉️", catering: "🎉", new_review: "⭐", order_status: "📦",
};

// Shows a pop-up the moment a NEW notification arrives. It does NOT mark it as read,
// so the bell badge and the Notifications page still show it until you open it.
export default function NotificationToast() {
  const { data: session } = useSession();
  const { notifications, isLoading } = useNotifications();
  const seen = useRef<Set<number> | null>(null);
  const email = session?.user?.email;

  useEffect(() => { seen.current = null; }, [email]); // new login = start fresh

  useEffect(() => {
    if (isLoading || !email) return;
    if (seen.current === null) {               // first load: remember what already exists, don't pop it up
      seen.current = new Set(notifications.map((n) => n.id));
      return;
    }
    notifications.forEach((n) => {
      if (seen.current!.has(n.id)) return;
      seen.current!.add(n.id);
      if (!n.is_read) {
        toast(n.message || n.title, { icon: EMOJI[n.type] || "🔔", duration: 6000 });
      }
    });
  }, [notifications, isLoading, email]);

  return null;
}