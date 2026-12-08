"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Printer } from "lucide-react";

const peso = (n: any) => `₱${Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
const payLabel: Record<string, string> = { gcash: "GCash", bank: "Bank Transfer", cash: "Cash on Delivery" };

function Receipt({ order, copy }: { order: any; copy: string }) {
  return (
    <div className="bg-white max-w-md mx-auto p-6 border border-stone-300 rounded-lg mb-6 text-sm receipt-page">
      <div className="text-center border-b border-dashed pb-3 mb-3">
        <h2 className="text-lg font-bold">Kuya Jun's Atchup Sabaw Eatery</h2>
        <p className="text-xs text-stone-500">Official Order Receipt</p>
        <p className="mt-1 inline-block px-2 py-0.5 border border-stone-400 text-xs font-semibold tracking-widest">{copy}</p>
      </div>
      <div className="space-y-1 mb-3">
        <p><b>Order #:</b> {order.order_number}</p>
        <p><b>Date:</b> {order.placed_at}</p>
        <p><b>Customer:</b> {order.customer_name}</p>
        {order.customer_phone && <p><b>Phone:</b> {order.customer_phone}</p>}
        <p><b>Delivery:</b> {order.delivery_address}</p>
        <p><b>Schedule:</b> {order.delivery_date_text} at {order.delivery_time_text}</p>
        {order.special_instructions && <p><b>Notes:</b> {order.special_instructions}</p>}
      </div>
      <table className="w-full border-t border-b border-dashed my-3">
        <thead><tr className="text-left text-xs text-stone-500"><th className="py-1">Item</th><th>Qty</th><th className="text-right">Price</th><th className="text-right">Amount</th></tr></thead>
        <tbody>
          {order.items.map((i: any) => (
            <tr key={i.id}><td className="py-1">{i.product_name}</td><td>{i.quantity}</td><td className="text-right">{peso(i.price)}</td><td className="text-right">{peso(i.subtotal)}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-between text-base font-bold"><span>TOTAL</span><span>{peso(order.total_amount)}</span></div>
      <div className="mt-3 space-y-1">
        <p><b>Payment method:</b> {payLabel[order.payment_method] || order.payment_method}</p>
        <p><b>Payment status:</b> <span className="uppercase">{order.payment_status}</span></p>
        <p><b>Order status:</b> <span className="uppercase">{order.status}</span></p>
      </div>
      <p className="text-center text-xs text-stone-500 mt-4 border-t border-dashed pt-3">Thank you for ordering from Kuya Jun's!</p>
    </div>
  );
}

export default function ReceiptPage() {
  const params = useParams();
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<"both" | "customer" | "admin">("both"); // staff only

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/orders/${params.id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load receipt");
        setOrder(data);
      } catch (e: any) { setError(e.message); }
    })();
  }, [params.id]);

  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!order) return <div className="p-8 text-center">Loading receipt...</div>;

  const staff = order.viewer_is_staff;
  const showCustomer = !staff || view === "both" || view === "customer";
  const showAdmin = staff && (view === "both" || view === "admin");

  return (
    <div className="min-h-screen bg-stone-100 py-8 px-4">
      <style>{`@media print { nav, aside, footer, .no-print { display: none !important; } body { background: #fff; } .receipt-page { border: none; break-inside: avoid; } .copy-break { page-break-before: always; } }`}</style>
      <div className="max-w-md mx-auto mb-4 space-y-3 no-print">
        <div className="flex justify-between items-center">
          <Link href={staff ? "/admin/orders" : "/orders"} className="text-orange-600 hover:underline">← Back</Link>
          <button onClick={() => window.print()} className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Printer className="w-4 h-4" />Print</button>
        </div>
        {staff && (
          <div className="flex gap-2 text-sm">
            {([["both", "Both copies"], ["customer", "Customer copy"], ["admin", "Admin copy"]] as const).map(([v, label]) => (
              <button key={v} onClick={() => setView(v)} className={`px-3 py-1.5 rounded-lg border ${view === v ? "bg-[#c17817] text-white border-[#c17817]" : "bg-white border-stone-300"}`}>{label}</button>
            ))}
          </div>
        )}
      </div>
      {showCustomer && <Receipt order={order} copy="CUSTOMER COPY" />}
      {showAdmin && <div className={showCustomer ? "copy-break" : ""}><Receipt order={order} copy="ADMIN COPY" /></div>}
    </div>
  );
}