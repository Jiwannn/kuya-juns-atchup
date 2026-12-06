"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";

const OWNER_EMAILS = ["febiemosura983@gmail.com", "superadmin@gmail.com"];

export default function NotificationToast() {
  const { data: session } = useSession();
  
  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
  const isStaff = isAdmin || userRole === "staff";

  useEffect(() => {
    if (!isStaff) return; // Only run for Admin or Staff

    const fetchAndToast = async () => {
      try {
        const response = await fetch("/api/notifications");
        if (!response.ok) return;
        
        const notifications = await response.json();
        
        // Safety check in case the API returns an error object
        if (!Array.isArray(notifications)) return;

        notifications.forEach((notif: any) => {
          if (notif.is_read) return;

          const emoji = notif.type === 'new_order' ? '🛒' : 
                       notif.type === 'contact' ? '✉️' : 
                       notif.type === 'catering' ? '🎉' : '🔔';

          const bgColor = notif.type === 'new_order' ? '#ecfdf5' : 
                         notif.type === 'contact' ? '#eff6ff' : 
                         notif.type === 'catering' ? '#faf5ff' : '#fffbeb';

          toast(notif.message, {
            icon: emoji,
            duration: 6000,
            position: 'top-right',
            style: {
              backgroundColor: bgColor,
              border: '1px solid #e5e7eb',
              color: '#1f2937',
            },
          });

          // Mark as read after showing
          fetch("/api/notifications", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: notif.id }),
          });
        });
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchAndToast();
    const interval = setInterval(fetchAndToast, 30000);
    return () => clearInterval(interval);
  }, [isStaff]);

  return null;
}