"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Calendar, Users, Mail, Phone, Wallet, AlertCircle, RefreshCw } from "lucide-react";

interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  event_type: string;
  event_date: string;
  estimated_guests: number;
  budget_range: string | null;
  message: string | null;
  status: string;
  created_at: string;
}

export default function AdminCatering() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
  const isStaff = isAdmin || userRole === "staff"; // Allow Staff

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/auth/signin"); return; }
    if (status === "authenticated" && !isStaff) { router.push("/"); return; }
    if (status === "authenticated") fetchInquiries();
  }, [status, isStaff, router, filter]);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/catering");
      const text = await res.text();
      const data = text ? JSON.parse(text) : [];
      setInquiries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching catering inquiries:", err);
      setError("Failed to load inquiries");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/catering/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) {
        alert(data.error || "Failed to update");
      } else {
        setInquiries((prev) =>
          prev.map((i) => (i.id === id ? { ...i, status } : i))
        );
      }
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const nextStatuses: Record<string, string[]> = {
    new: ["contacted", "cancelled"],
    contacted: ["confirmed", "cancelled"],
    confirmed: ["completed", "cancelled"],
    completed: [],
    cancelled: [],
  };

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const statusColor = (s: string) => {
    switch (s) {
      case "new":       return "bg-blue-100 text-blue-800";
      case "contacted": return "bg-amber-100 text-amber-800";
      case "confirmed": return "bg-emerald-100 text-emerald-800";
      case "completed": return "bg-emerald-200 text-emerald-900";
      case "cancelled": return "bg-red-100 text-red-800";
      default:          return "bg-stone-100 text-stone-800";
    }
  };

  const formatBudget = (range: string | null) => {
    if (!range) return "—";
    switch (range) {
      case "below-5000":  return "Below ₱5,000";
      case "5000-10000":  return "₱5,000 – ₱10,000";
      case "10000-20000": return "₱10,000 – ₱20,000";
      case "above-20000": return "Above ₱20,000";
      default:            return range;
    }
  };

  const filtered = filter === "all" ? inquiries : inquiries.filter((i) => i.status === filter);

  if (status === "loading") {
    return <div className="flex justify-center items-center min-h-screen"><div className="loading-spinner"></div></div>;
  }
  if (!isStaff) return <div className="p-6">Access Denied</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Catering Inquiries</h1>
          <p className="text-stone-500 mt-1">Manage event bookings and quotes</p>
        </div>
        <button
          onClick={fetchInquiries}
          disabled={loading}
          className="px-4 py-2 bg-[#f5e6d3] text-[#2d1810] rounded-lg hover:bg-[#e8d5b8] transition flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="card p-4 mb-6">
        <div className="flex gap-2 flex-wrap">
          {["all", "new", "contacted", "confirmed", "completed", "cancelled"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg ${filter === f ? "bg-[#c17817] text-white" : "bg-stone-100"}`}
            >
              {cap(f)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card p-12 text-center"><div className="loading-spinner mx-auto"></div></div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center text-stone-500">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-stone-300" />
          <p>No inquiries found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => (
            <div key={inq.id} className="card p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-stone-800">{inq.event_type} Event</h3>
                  <p className="text-sm text-stone-500">by {inq.name}</p>
                </div>
                <select
                  value={inq.status}
                  onChange={(e) => updateStatus(inq.id, e.target.value)}
                  disabled={updatingId === inq.id || nextStatuses[inq.status]?.length === 0}
                  className={`px-3 py-1 rounded-full text-sm font-medium border-0 cursor-pointer ${statusColor(inq.status)} disabled:opacity-60`}
                >
                  <option value={inq.status}>{cap(inq.status)}</option>
                  {nextStatuses[inq.status]?.map((s) => (
                    <option key={s} value={s}>{cap(s)}</option>
                  ))}
                </select>
              </div>

              <div className="grid md:grid-cols-3 gap-3 text-sm mb-4">
                <div className="flex items-center gap-2 text-stone-600">
                  <Mail className="w-4 h-4 text-stone-400" />{inq.email}
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <Phone className="w-4 h-4 text-stone-400" />{inq.phone}
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <Calendar className="w-4 h-4 text-stone-400" />
                  {new Date(inq.event_date).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <Users className="w-4 h-4 text-stone-400" />{inq.estimated_guests} guests
                </div>
                <div className="flex items-center gap-2 text-stone-600">
                  <Wallet className="w-4 h-4 text-stone-400" />
                  {formatBudget(inq.budget_range)}
                </div>
              </div>

              {inq.message && (
                <p className="text-sm text-stone-600 bg-stone-50 p-3 rounded-lg mb-3">
                  {inq.message}
                </p>
              )}

              <p className="text-xs text-stone-400">
                Submitted {new Date(inq.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}