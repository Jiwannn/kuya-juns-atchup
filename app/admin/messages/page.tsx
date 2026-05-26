"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageSquare, Mail, Phone, User, Calendar, CheckCircle, XCircle, AlertCircle, Search, RefreshCw, ChevronLeft, ChevronRight, Eye, Trash2, Inbox } from "lucide-react";
import Link from "next/link";

interface ContactMessage {
  id: number; name: string; email: string; phone: string; subject: string; message: string; status: 'unread' | 'read' | 'replied'; created_at: string;
}

export default function AdminMessages() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const messageId = searchParams?.get('id');
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'replied'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const messagesPerPage = 10;

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.push("/auth/signin"); return; }
    if (!isAdmin) { router.push("/"); return; }
    fetchMessages();
  }, [session, status, router, currentPage, filter]);

  useEffect(() => {
    if (messageId && messages.length > 0) {
      const message = messages.find(m => m.id === parseInt(messageId));
      if (message) { setSelectedMessage(message); if (message.status === 'unread') handleStatusChange(message.id, 'read'); }
    }
  }, [messageId, messages]);

  const fetchMessages = async () => {
    try {
      setLoading(true); setError(null);
      const url = `/api/contact?page=${currentPage}&limit=${messagesPerPage}&status=${filter}&search=${searchTerm}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch messages");
      const data = await response.json();
      setMessages(data.messages || []); setTotalPages(data.totalPages || 1);
    } catch (error) { console.error("Error fetching messages:", error); setError("Failed to load messages."); }
    finally { setLoading(false); setRefreshing(false); }
  };

  const handleRefresh = () => { setRefreshing(true); fetchMessages(); };
  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setCurrentPage(1); fetchMessages(); };

  const handleStatusChange = async (id: number, newStatus: 'read' | 'replied') => {
    try {
      const response = await fetch(`/api/contact/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: newStatus }) });
      if (response.ok) { setMessages(messages.map(msg => msg.id === id ? { ...msg, status: newStatus } : msg)); if (selectedMessage?.id === id) setSelectedMessage({ ...selectedMessage, status: newStatus }); }
    } catch (error) { console.error("Error updating message status:", error); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    try {
      const response = await fetch(`/api/contact/${id}`, { method: "DELETE" });
      if (response.ok) { setMessages(messages.filter(msg => msg.id !== id)); if (selectedMessage?.id === id) setSelectedMessage(null); }
    } catch (error) { console.error("Error deleting message:", error); }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'unread': return <span className="badge badge-error">Unread</span>;
      case 'read': return <span className="badge badge-warning">Read</span>;
      case 'replied': return <span className="badge badge-success">Replied</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const formatDate = (dateString: string) => new Date(dateString).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner"></div></div>;
  if (!session || !isAdmin) return <div className="min-h-screen flex items-center justify-center"><div className="text-center max-w-md p-8 card"><h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1><p className="text-stone-600">Only administrators can view messages.</p><Link href="/" className="inline-block mt-4 btn-primary">Go to Home</Link></div></div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-3xl font-bold text-stone-800">Contact Messages</h1><p className="text-stone-500 mt-1">Manage customer inquiries</p></div>
        <button onClick={handleRefresh} disabled={refreshing} className="px-4 py-2 bg-[#f5e6d3] text-[#2d1810] rounded-lg hover:bg-[#e8d5b8] transition flex items-center gap-2"><RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />Refresh</button>
      </div>
      <div className="card p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex gap-2 flex-wrap">
            {(['all', 'unread', 'read', 'replied'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg transition ${filter === f ? 'bg-[#c17817] text-white' : 'bg-stone-100 hover:bg-stone-200'}`}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
            ))}
          </div>
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="flex-1 relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 w-5 h-5" /><input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search..." className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817]" /></div>
            <button type="submit" className="px-4 py-2 bg-[#2d1810] text-white rounded-lg hover:bg-[#5c3a2e]">Search</button>
          </form>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card overflow-hidden">
          <div className="p-3 bg-stone-50 border-b flex justify-between items-center"><h3 className="font-semibold text-stone-700">Messages ({messages.length})</h3><Inbox className="w-4 h-4 text-stone-400" /></div>
          <div className="overflow-y-auto max-h-[600px]">
            {messages.length === 0 ? <div className="p-8 text-center text-stone-500"><MessageSquare className="w-12 h-12 mx-auto mb-3 text-stone-300" /><p>No messages found</p></div> :
              messages.map((message) => (
                <div key={message.id} id={`message-${message.id}`} onClick={() => { setSelectedMessage(message); if (message.status === 'unread') handleStatusChange(message.id, 'read'); }} className={`p-4 cursor-pointer transition ${selectedMessage?.id === message.id ? 'bg-[#f5e6d3] border-l-4 border-[#c17817]' : 'hover:bg-stone-50'} ${message.status === 'unread' ? 'bg-red-50/30' : ''}`}>
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2"><div className="w-8 h-8 bg-[#f5e6d3] rounded-full flex items-center justify-center"><span className="text-[#2d1810] font-semibold text-sm">{message.name?.charAt(0) || '?'}</span></div><div><p className="font-medium text-stone-800">{message.name}</p><p className="text-xs text-stone-500">{message.email}</p></div></div>
                    {getStatusBadge(message.status)}
                  </div>
                  <p className="text-sm font-medium text-stone-700 mb-1">{message.subject}</p>
                  <p className="text-xs text-stone-500 line-clamp-2">{message.message}</p>
                  <p className="text-xs text-stone-400 mt-2">{formatDate(message.created_at)}</p>
                </div>
              ))
            }
          </div>
          {totalPages > 1 && (
            <div className="flex justify-between items-center p-4 border-t">
              <button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} className="p-2 text-stone-600 hover:text-[#c17817] disabled:text-stone-300"><ChevronLeft className="w-5 h-5" /></button>
              <span className="text-sm text-stone-600">Page {currentPage} of {totalPages}</span>
              <button onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="p-2 text-stone-600 hover:text-[#c17817] disabled:text-stone-300"><ChevronRight className="w-5 h-5" /></button>
            </div>
          )}
        </div>
        <div className="card p-6">
          {selectedMessage ? (
            <div>
              <div className="flex justify-between items-start mb-4"><h2 className="text-xl font-bold text-stone-800">Message Details</h2><button onClick={() => handleDelete(selectedMessage.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button></div>
              <div className="space-y-4">
                <div className="bg-stone-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-stone-500 mb-3">Sender Information</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2"><User className="w-4 h-4 text-stone-400" /><span className="text-stone-800 font-medium">{selectedMessage.name}</span></div>
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-stone-400" /><a href={`mailto:${selectedMessage.email}`} className="text-[#c17817] hover:underline">{selectedMessage.email}</a></div>
                    {selectedMessage.phone && <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-stone-400" /><a href={`tel:${selectedMessage.phone}`} className="text-[#c17817] hover:underline">{selectedMessage.phone}</a></div>}
                    <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-stone-400" /><span className="text-sm text-stone-600">{formatDate(selectedMessage.created_at)}</span></div>
                    <div className="flex items-center gap-2 mt-2"><span className="text-sm font-medium text-stone-500">Status:</span>{getStatusBadge(selectedMessage.status)}</div>
                  </div>
                </div>
                <div className="bg-stone-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-stone-500 mb-2">Subject</h3><p className="text-stone-800 font-medium mb-4">{selectedMessage.subject}</p>
                  <h3 className="text-sm font-medium text-stone-500 mb-2">Message</h3><div className="bg-white p-3 rounded border border-stone-200"><p className="text-stone-700 whitespace-pre-wrap">{selectedMessage.message}</p></div>
                </div>
                <div className="flex gap-2">
                  {selectedMessage.status === 'unread' && <button onClick={() => handleStatusChange(selectedMessage.id, 'read')} className="flex-1 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition flex items-center justify-center gap-2"><Eye className="w-4 h-4" />Mark as Read</button>}
                  <button onClick={() => handleStatusChange(selectedMessage.id, 'replied')} className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center justify-center gap-2"><CheckCircle className="w-4 h-4" />Mark as Replied</button>
                  <a href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2" target="_blank" rel="noopener noreferrer"><Mail className="w-4 h-4" />Reply</a>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center text-stone-500"><MessageSquare className="w-16 h-16 mb-4 text-stone-300" /><p className="text-lg font-medium">No message selected</p><p className="text-sm">Click on a message to view details</p></div>
          )}
        </div>
      </div>
    </div>
  );
}