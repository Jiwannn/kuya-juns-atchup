"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";

export default function NotificationToast() {
  const { data: session } = useSession();
  const isOwner = session?.user?.email === "febiemosura983@gmail.com";

  useEffect(() => {
    if (!isOwner) return;

    const fetchAndToast = async () => {
      try {
        const response = await fetch("/api/notifications");
        if (!response.ok) return;
        
        const notifications = await response.json();
        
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
  }, [isOwner]);

  return null;
}