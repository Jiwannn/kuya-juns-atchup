"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Mail, CheckCircle, Trash2, RefreshCw, AlertCircle, Search, ChevronLeft, ChevronRight } from "lucide-react";

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export default function AdminMessages() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // Pagination & Filters
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === "admin";
  const isStaff = isAdmin || userRole === "staff";

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/auth/signin"); return; }
    if (status === "authenticated" && !isStaff) { router.push("/"); return; }
    if (status === "authenticated") fetchMessages();
  }, [status, isStaff, router, page, filterStatus]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const query = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        status: filterStatus,
        search: search
      });

      const res = await fetch(`/api/contact?${query.toString()}`);
      
      const text = await res.text();
      if (!res.ok) throw new Error(text || "Failed to load messages");
      
      const data = text ? JSON.parse(text) : {};
      
      // FIX: Your API returns an object with a "messages" array inside it
      if (data.messages && Array.isArray(data.messages)) {
        setMessages(data.messages);
        setTotalPages(data.totalPages || 1);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      setError("Failed to load messages. Please try again.");
      setMessages([]); // Prevent map crash
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // Reset to page 1 on new search
    fetchMessages();
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMessages();
  };

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      await fetch(`/api/contact/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      fetchMessages();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const deleteMessage = async (id: number) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    try {
      await fetch(`/api/contact/${id}`, { method: "DELETE" });
      fetchMessages();
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  if (status === "loading") return <div className="p-10 text-center">Loading...</div>;
  if (!isStaff) return <div className="p-10 text-center text-red-600">Access Denied</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Contact Messages</h1>
          <p className="text-stone-500 mt-1">Read and reply to customer inquiries</p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing} className="px-4 py-2 bg-[#f5e6d3] text-[#2d1810] rounded-lg hover:bg-[#e8d5b8] transition flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex gap-2 flex-wrap">
            {["all", "unread", "read", "replied"].map(f => (
              <button 
                key={f} 
                onClick={() => { setFilterStatus(f); setPage(1); }} 
                className={`px-4 py-2 rounded-lg capitalize ${filterStatus === f ? "bg-[#c17817] text-white" : "bg-stone-100"}`}
              >
                {f}
              </button>
            ))}
          </div>
          <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
            <input 
              type="text" 
              placeholder="Search messages..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817] w-full md:w-64"
            />
            <button type="submit" className="px-4 py-2 bg-[#2d1810] text-white rounded-lg hover:bg-[#5c3a2e]">Search</button>
          </form>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {loading && messages.length === 0 ? (
        <div className="card p-12 text-center"><div className="loading-spinner mx-auto"></div></div>
      ) : messages.length === 0 ? (
        <div className="card p-12 text-center text-stone-500">
          <Mail className="w-12 h-12 mx-auto mb-3 text-stone-300" />
          <p>No messages found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="card p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg text-stone-800">{msg.subject}</h3>
                  <p className="text-sm text-stone-500">
                    From: <span className="font-medium text-stone-700">{msg.name}</span> ({msg.email})
                    {msg.phone && <span> · {msg.phone}</span>}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
                  msg.status === 'unread' ? 'bg-blue-100 text-blue-800' : 
                  msg.status === 'replied' ? 'bg-emerald-100 text-emerald-800' : 
                  'bg-stone-100 text-stone-600'
                }`}>
                  {msg.status}
                </span>
              </div>
              <p className="text-stone-700 mt-4 p-4 bg-stone-50 rounded-lg whitespace-pre-wrap">{msg.message}</p>
              
              <div className="flex justify-between items-center mt-4 pt-4 border-t text-sm">
                <span className="text-stone-400">{new Date(msg.created_at).toLocaleString()}</span>
                <div className="flex gap-4">
                  {msg.status === 'unread' && (
                    <button onClick={() => updateStatus(msg.id, 'read')} className="text-blue-600 hover:underline flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Mark Read
                    </button>
                  )}
                  {msg.status !== 'replied' && (
                    <button onClick={() => updateStatus(msg.id, 'replied')} className="text-emerald-600 hover:underline flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Mark Replied
                    </button>
                  )}
                  <button onClick={() => deleteMessage(msg.id)} className="text-red-600 hover:underline flex items-center gap-1">
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && !loading && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 text-stone-600 hover:text-[#c17817] disabled:text-stone-300">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-stone-600">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 text-stone-600 hover:text-[#c17817] disabled:text-stone-300">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}