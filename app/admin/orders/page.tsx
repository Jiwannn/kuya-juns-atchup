"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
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

export default function AdminOrders() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/auth/signin"); }
    fetchOrders();
  }, [status, router, filter]);

  const fetchOrders = async () => {
    try {
      const url = filter === "all" ? "/api/orders" : `/api/orders?status=${filter}`;
      const response = await fetch(url);
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    try {
      await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      fetchOrders();
    } catch (error) { console.error("Error updating order:", error); }
  };

  if (!isAdmin) return <div>Access Denied</div>;
  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="section-title">Manage Orders</h1>
      <div className="card p-4 mb-6">
        <div className="flex gap-2">
          {["all", "pending", "processing", "completed"].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg ${filter === f ? "bg-[#c17817] text-white" : "bg-stone-100"}`}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
          ))}
        </div>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-[#f5e6d3]">
            <tr>
              <th className="px-6 py-3 text-left">Order #</th><th className="px-6 py-3 text-left">Customer</th><th className="px-6 py-3 text-left">Total</th><th className="px-6 py-3 text-left">Status</th><th className="px-6 py-3 text-left">Payment</th><th className="px-6 py-3 text-left">Date</th><th className="px-6 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b hover:bg-stone-50">
                <td className="px-6 py-4 font-mono">{order.order_number}</td>
                <td className="px-6 py-4">{order.customer_name}</td>
                <td className="px-6 py-4">₱{Number(order.total_amount).toFixed(2)}</td>
                <td className="px-6 py-4">
                  <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)} className={`px-2 py-1 rounded text-sm ${order.status === 'pending' ? 'bg-amber-100 text-amber-800' : order.status === 'processing' ? 'bg-blue-100 text-blue-800' : order.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-800'}`}>
                    <option value="pending">Pending</option><option value="processing">Processing</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-6 py-4"><span className={`badge ${order.payment_status === 'paid' ? 'badge-success' : order.payment_status === 'pending' ? 'badge-warning' : 'badge-error'}`}>{order.payment_status}</span></td>
                <td className="px-6 py-4">{new Date(order.created_at).toLocaleDateString()}</td>
                <td className="px-6 py-4"><Link href={`/admin/orders/${order.id}`} className="p-2 text-blue-600 hover:bg-blue-50 rounded inline-block"><Eye className="w-5 h-5" /></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}