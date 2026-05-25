"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import { Bell, ShoppingBag, Mail, Users, AlertCircle } from "lucide-react";

export default function NotificationToast() {
  const { data: session } = useSession();
  const isOwner = session?.user?.email === "febiemosura983@gmail.com";

  useEffect(() => {
    if (!isOwner) return;

    // Poll for new notifications every 30 seconds
    const interval = setInterval(async () => {
      try {
        const response = await fetch("/api/notifications");
        const notifications = await response.json();
        
        notifications.forEach((notif: any) => {
          // Skip if notification is already read
          if (notif.is_read) return;

          // Get icon based on notification type
          const getIcon = (type: string) => {
            switch (type) {
              case 'new_order':
                return <ShoppingBag className="w-5 h-5 text-emerald-600" />;
              case 'contact':
                return <Mail className="w-5 h-5 text-blue-600" />;
              case 'catering':
                return <Users className="w-5 h-5 text-purple-600" />;
              default:
                return <Bell className="w-5 h-5 text-amber-600" />;
            }
          };

          // Get background color based on type
          const getBgColor = (type: string) => {
            switch (type) {
              case 'new_order':
                return 'border-l-emerald-500 bg-emerald-50';
              case 'contact':
                return 'border-l-blue-500 bg-blue-50';
              case 'catering':
                return 'border-l-purple-500 bg-purple-50';
              default:
                return 'border-l-amber-500 bg-amber-50';
            }
          };

          toast.custom((t) => (
            <div
              className={`${
                t.visible ? 'animate-enter' : 'animate-leave'
              } max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
            >
              <div className={`w-1 rounded-l-lg ${getBgColor(notif.type)}`}></div>
              <div className="flex-1 p-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0 pt-0.5">
                    {getIcon(notif.type)}
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="text-sm font-semibold text-gray-900">
                      {notif.title}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {notif.message}
                    </p>
                    <p className="mt-2 text-xs text-gray-400">
                      {new Date(notif.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <button
                    onClick={async () => {
                      toast.dismiss(t.id);
                      // Mark as read
                      await fetch("/api/notifications", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: notif.id })
                      });
                    }}
                    className="ml-4 flex-shrink-0 rounded-md p-1 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#c17817]"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ), {
            duration: 5000,
            position: 'top-right',
          });
        });
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [isOwner]);

  return null;
}