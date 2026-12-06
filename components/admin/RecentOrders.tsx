"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STATUS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800", processing: "bg-blue-100 text-blue-800",
  completed: "bg-emerald-100 text-emerald-800", cancelled: "bg-stone-200 text-stone-700",
};
const PAY: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800", paid: "bg-emerald-100 text-emerald-800", verified: "bg-teal-100 text-teal-800",
};
const peso = (n: any) => `₱${Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

export default function RecentOrders({ title, status, limit = 6 }: { title: string; status?: string; limit?: number }) {
  const [orders, setOrders] = useState<any[] | null>(null);

  useEffect(() => {
    fetch(`/api/orders${status ? `?status=${status}` : ""}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setOrders((Array.isArray(d) ? d : []).slice(0, limit)))
      .catch(() => setOrders([]));
  }, [status, limit]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b">
        <h2 className="font-semibold text-stone-800">{title}</h2>
        <Link href="/admin/orders" className="text-sm text-[#c17817] hover:underline">View all</Link>
      </div>
      {orders === null ? (
        <div className="p-5 space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-8 w-full" />)}</div>
      ) : orders.length === 0 ? (
        <p className="text-center text-stone-500 py-10">No orders to show</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#f5e6d3] text-[#2d1810]">
              <tr>{["Order #", "Customer", "Total", "Status", "Payment", ""].map((h) => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide whitespace-nowrap">{h}</th>)}</tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-stone-100 hover:bg-[#faf5ef]">
                  <td className="px-4 py-3 font-mono text-xs">{o.order_number}</td>
                  <td className="px-4 py-3">{o.customer_name}</td>
                  <td className="px-4 py-3 font-medium">{peso(o.total_amount)}</td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS[o.status] || ""}`}>{o.status}</span></td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${PAY[o.payment_status] || ""}`}>{o.payment_status}</span></td>
                  <td className="px-4 py-3 text-right"><Link href={`/admin/orders/${o.id}`} className="text-[#c17817] hover:underline">Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}