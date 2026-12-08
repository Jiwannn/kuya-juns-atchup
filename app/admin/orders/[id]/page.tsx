"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

interface OrderItem {
  id: number;
  product_name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  total_amount: number;
  status: string;
  payment_method: string;
  payment_status: string;
  delivery_address: string;
  delivery_date: string;
  delivery_time: string;
  special_instructions: string;
  created_at: string;
  items: OrderItem[];
}

const nextStatuses: Record<string, string[]> = {
  pending: ["processing", "cancelled"],
  processing: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};
const paymentTransitions: Record<string, string[]> = {
  pending: ["paid"],
  paid: ["verified"],
  verified: [],
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function OrderDetails() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
  const isStaff = isAdmin || userRole === "staff";

  useEffect(() => {
    if (status === "loading") return;
    if (!isStaff) { router.push("/"); return; }
    fetchOrder();
  }, [status, isStaff, router, params.id]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${params.id}`);
      const data = await response.json();
      setOrder(response.ok ? data : null);
    } catch (error) {
      console.error("Error fetching order:", error);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const patchOrder = async (body: object) => {
    try {
      const res = await fetch(`/api/orders/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) { const d = await res.json(); alert(d.error); }
      fetchOrder();
    } catch (error) { console.error("Error updating order:", error); }
  };

  // Helper to format 24h time to 12h format
  const formatTime = (timeStr: string) => {
    if (!timeStr) return "";
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedH = h % 12 || 12;
    return `${formattedH}:${minutes} ${ampm}`;
  };

  if (status === "loading" || loading) return <div className="p-10"><div className="loading-spinner" /></div>;
  if (!order) return <div className="p-10 text-center text-red-600 font-bold">Order not found</div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <Link href="/admin/orders" className="text-[#c17817] hover:underline">← Back to Orders</Link>
        <h1 className="text-3xl font-bold text-[#2d1810]">Order #{order.order_number}</h1>
        <Link href={`/orders/${order.id}/receipt`} className="ml-auto btn-secondary btn-sm">View Receipt</Link>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Order Items</h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <p className="font-medium">{item.product_name}</p>
                    <p className="text-sm text-stone-600">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">₱{Number(item.subtotal).toFixed(2)}</p>
                </div>
              ))}
              <div className="flex justify-between pt-2 text-lg font-bold">
                <span>Total:</span>
                <span className="text-[#c17817]">₱{Number(order.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Delivery Information</h2>
            <div className="space-y-2">
              <p><span className="font-medium">Name:</span> {order.customer_name}</p>
              <p><span className="font-medium">Email:</span> {order.customer_email}</p>
              {order.customer_phone && <p><span className="font-medium">Phone:</span> {order.customer_phone}</p>}
              <p><span className="font-medium">Address:</span> {order.delivery_address}</p>
              <p>
                <span className="font-medium">Delivery Date:</span>{" "}
                {new Date(order.delivery_date).toLocaleDateString()} at {formatTime(order.delivery_time)}
              </p>
              {order.special_instructions && (
                <p><span className="font-medium">Special Instructions:</span> {order.special_instructions}</p>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">Order Status</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Status</label>
                <select
                  value={order.status}
                  onChange={(e) => patchOrder({ status: e.target.value })}
                  disabled={nextStatuses[order.status]?.length === 0}
                  className="input-field disabled:bg-stone-100 disabled:text-stone-500"
                >
                  <option value={order.status}>{cap(order.status)}</option>
                  {nextStatuses[order.status]?.map((s) => (
                    <option key={s} value={s}>{cap(s)}</option>
                  ))}
                </select>
              </div>

              <div><p className="text-sm font-medium text-stone-700">Payment Method</p><p className="capitalize">{order.payment_method}</p></div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Payment Status</label>
                {order.status === "cancelled" ? (
                  // If the order is cancelled, show a static "Void" badge instead of a dropdown
                  <div className="px-4 py-2 bg-stone-100 border border-stone-200 rounded-lg text-stone-500 font-semibold uppercase text-sm">
                    Void
                  </div>
                ) : (
                  // If not cancelled, show the normal payment dropdown
                  <select
                    value={order.payment_status}
                    onChange={(e) => patchOrder({ payment_status: e.target.value })}
                    disabled={!isAdmin || paymentTransitions[order.payment_status]?.length === 0}
                    className="input-field disabled:bg-stone-100 disabled:text-stone-500"
                  >
                    <option value={order.payment_status}>{cap(order.payment_status)}</option>
                    {paymentTransitions[order.payment_status]?.map((s) => (
                      <option key={s} value={s}>{cap(s)}</option>
                    ))}
                  </select>
                )}
                {!isAdmin && order.status !== "cancelled" && <p className="text-xs text-stone-500 mt-1">Only an admin can change payment status.</p>}
              </div>

              <div><p className="text-sm font-medium text-stone-700">Order Date</p><p>{new Date(order.created_at).toLocaleString()}</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}