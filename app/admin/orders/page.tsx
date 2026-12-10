"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, Receipt } from "lucide-react";
import Link from "next/link";

interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  total_amount: number;
  status: string;
  payment_status: string;
  created_at: string;
}

const nextStatuses: Record<string, string[]> = {
  pending: ["processing", "cancelled"],
  processing: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function AdminOrders() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
  const isStaff = isAdmin || userRole === "staff";

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") { router.push("/auth/signin"); return; }
    fetchOrders();
  }, [status, router, filter]);

  const fetchOrders = async () => {
    try {
      const url = filter === "all" ? "/api/orders" : `/api/orders?status=${filter}`;
      const response = await fetch(url, { cache: "no-store" });
      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (id: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) { const d = await res.json(); alert(d.error); }
      fetchOrders();
    } catch (error) { console.error("Error updating order:", error); }
  };

  // Helper to determine what payment label to show
  const getPaymentLabel = (paymentStatus: string, orderStatus: string) => {
    if (orderStatus === "cancelled") return "Void";
    return paymentStatus;
  };

  if (status === "loading" || loading) return <div className="p-10"><div className="loading-spinner" /></div>;
  if (!isStaff) return <div className="p-10 text-red-600 font-bold">Access Denied</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Manage Orders</h1>
      </div>

      <div className="card p-4 mb-6">
        <div className="flex gap-2 flex-wrap">
          {["all", "pending", "processing", "completed", "cancelled"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg ${filter === f ? "bg-[#c17817] text-white" : "bg-stone-100"}`}>{cap(f)}</button>
          ))}
        </div>
      </div>

      <div className="card overflow-x-auto bg-white shadow-sm rounded-lg">
        <table className="w-full">
          <thead className="bg-[#f5e6d3]">
            <tr>
              <th className="px-6 py-3 text-left">Order #</th>
              <th className="px-6 py-3 text-left">Customer</th>
              <th className="px-6 py-3 text-left">Total</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-left">Payment</th>
              <th className="px-6 py-3 text-left">Date</th>
              <th className="px-6 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr><td colSpan={7} className="px-6 py-10 text-center text-stone-500">No orders found</td></tr>
            )}
            {orders.map((order) => {
              const payLabel = getPaymentLabel(order.payment_status, order.status);
              return (
                <tr key={order.id} className="border-b hover:bg-stone-50">
                  <td className="px-6 py-4 font-mono">{order.order_number}</td>
                  <td className="px-6 py-4">{order.customer_name}</td>
                  <td className="px-6 py-4">₱{Number(order.total_amount).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      disabled={nextStatuses[order.status]?.length === 0}
                      className={`px-2 py-1 rounded text-sm ${order.status === "pending" ? "bg-amber-100 text-amber-800" : order.status === "processing" ? "bg-blue-100 text-blue-800" : order.status === "completed" ? "bg-emerald-100 text-emerald-800" : "bg-stone-100 text-stone-800"}`}
                    >
                      <option value={order.status}>{cap(order.status)}</option>
                      {nextStatuses[order.status]?.map((s) => (
                        <option key={s} value={s}>{cap(s)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge ${
                      payLabel === "paid" ? "badge-success" : 
                      payLabel === "pending" ? "badge-warning" : 
                      payLabel === "Void" ? "badge-neutral" : "badge-info"
                    }`}>
                      {cap(payLabel)}
                    </span>
                  </td>
                  <td className="px-6 py-4">{new Date(order.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Link href={`/admin/orders/${order.id}`} title="View / update" className="p-2 text-blue-600 hover:bg-blue-50 rounded inline-block"><Eye className="w-5 h-5" /></Link>
                      <Link href={`/orders/${order.id}/receipt`} title="Receipt" className="p-2 text-stone-600 hover:bg-stone-100 rounded inline-block"><Receipt className="w-5 h-5" /></Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}