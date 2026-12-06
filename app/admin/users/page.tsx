"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Users, Mail, Calendar, Shield, Search, ChevronLeft, ChevronRight, UserCog, AlertCircle, RefreshCw, Crown, CheckCircle } from "lucide-react";
import Link from "next/link";

interface User { id: number; name: string; email: string; role: string; provider: string; created_at: string; order_count?: number; }

export default function AdminUsers() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updatingRole, setUpdatingRole] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [updateCounter, setUpdateCounter] = useState(0);
  const usersPerPage = 10;
  const PROTECTED_EMAILS = ["febiemosura983@gmail.com", "superadmin@gmail.com"];

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.push("/auth/signin"); return; }
    if (!isAdmin) { router.push("/"); return; }
    fetchUsers();
  }, [session, status, router, currentPage, updateCounter]);

  const fetchUsers = async () => {
    try { setLoading(true); setError(null); const timestamp = new Date().getTime(); const url = `/api/admin/users?page=${currentPage}&limit=${usersPerPage}&_=${timestamp}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ''}`; const response = await fetch(url, { headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache', 'Expires': '0' } }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Failed to fetch users"); setUsers(data.users || []); setTotalPages(data.totalPages || 1); } catch (error) { setError("Failed to load users."); } finally { setLoading(false); }
  };

  const handleRefresh = () => { setUpdateCounter(prev => prev + 1); };
  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setCurrentPage(1); setUpdateCounter(prev => prev + 1); };

  const handleRoleChange = async (userId: number, newRole: string, uEmail: string) => {
    if (PROTECTED_EMAILS.includes(uEmail)) { alert("Cannot change protected accounts"); return; }
    if (uEmail === session?.user?.email) { alert("You cannot change your own role"); return; }
    setUpdatingRole(userId); setError(null); setSuccessMessage(null);
    try { const response = await fetch(`/api/admin/users/${userId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: newRole }) }); const data = await response.json(); if (response.ok) { setUsers(prevUsers => prevUsers.map(user => user.id === userId ? { ...user, role: newRole } : user)); setSuccessMessage(`User role updated to ${newRole}`); setUpdateCounter(prev => prev + 1); } else { setError(data.error || "Failed to update"); } } catch (error) { setError("Error updating role"); } finally { setUpdatingRole(null); }
  };

  const getRoleBadgeColor = (role: string) => {
    switch(role) {
      case 'owner':    return 'bg-purple-100 text-purple-800';
      case 'admin':    return 'bg-amber-100 text-amber-800';
      case 'staff':    return 'bg-blue-100 text-blue-800';
      case 'customer': return 'bg-emerald-100 text-emerald-800';
      default:         return 'bg-stone-100 text-stone-800';
    }
  };
  const getRoleIcon = (role: string) => {
    if (role === 'owner') return <Crown className="w-4 h-4 text-purple-600" />;
    if (role === 'admin') return <Shield className="w-4 h-4 text-amber-600" />;
    if (role === 'staff') return <UserCog className="w-4 h-4 text-blue-600" />;
    return <UserCog className="w-4 h-4 text-emerald-600" />;
  };
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const isProtected = (email: string) => PROTECTED_EMAILS.includes(email);
  const isCurrentUser = (email: string) => email === session?.user?.email;

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner"></div></div>;
  if (!session || !isAdmin) return <div className="min-h-screen flex items-center justify-center"><div className="text-center max-w-md p-8 card"><h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1><p className="text-stone-600">Only administrators can view users.</p><Link href="/" className="inline-block mt-4 btn-primary">Go to Home</Link></div></div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6"><div><h1 className="text-3xl font-bold text-stone-800">User Management</h1><p className="text-stone-500 mt-1">Manage user roles and permissions</p></div><button onClick={handleRefresh} disabled={loading} className="px-4 py-2 bg-[#f5e6d3] text-[#2d1810] rounded-lg hover:bg-[#e8d5b8] transition flex items-center gap-2"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button></div>
      {successMessage && <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6 flex items-center gap-2"><CheckCircle className="w-5 h-5 text-emerald-600" /><p className="text-emerald-700">{successMessage}</p></div>}
      <form onSubmit={handleSearch} className="mb-6"><div className="flex gap-2"><div className="flex-1 relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" /><input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search users..." className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c17817]" /></div><button type="submit" className="px-4 py-2 bg-[#2d1810] text-white rounded-lg hover:bg-[#5c3a2e]">Search</button></div></form>
      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-red-700">{error}</p></div>}
      <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full"><thead className="bg-stone-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase">User</th><th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase">Email</th><th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase">Role</th><th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase">Provider</th><th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase">Joined</th><th className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase">Actions</th></tr></thead><tbody className="divide-y divide-stone-200">
        {loading ? <tr><td colSpan={6} className="px-6 py-12 text-center"><div className="loading-spinner mx-auto"></div></td></tr> :
         users.length === 0 ? <tr><td colSpan={6} className="px-6 py-12 text-center text-stone-500"><Users className="w-12 h-12 mx-auto mb-3 text-stone-300" /><p>No users found</p></td></tr> :
         users.map((user) => {
           const protected_user = isProtected(user.email);
           const current_user = isCurrentUser(user.email);
           return (
             <tr key={user.id} className="hover:bg-stone-50">
               <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 bg-[#f5e6d3] rounded-full flex items-center justify-center"><span className="text-[#2d1810] font-semibold">{user.name?.charAt(0) || 'U'}</span></div><div><span className="font-medium text-stone-800">{user.name || 'No name'}</span>{protected_user && <span className="ml-2 badge badge-primary">Owner</span>}{current_user && <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs">You</span>}</div></div></td>
               <td className="px-6 py-4"><div className="flex items-center gap-2"><Mail className="w-4 h-4 text-stone-400" /><span className="text-sm text-stone-600">{user.email}</span></div></td>
               <td className="px-6 py-4"><div className="flex items-center gap-2">{getRoleIcon(user.role)}<span className={`badge ${getRoleBadgeColor(user.role)}`}>{user.role}</span></div></td>
               <td className="px-6 py-4"><span className="badge">{user.provider || 'credentials'}</span></td>
               <td className="px-6 py-4 text-sm text-stone-600"><Calendar className="w-4 h-4 inline mr-1 text-stone-400" />{formatDate(user.created_at)}</td>
               <td className="px-6 py-4">{!protected_user ? <select key={`select-${user.id}-${user.role}-${updateCounter}`} value={user.role} onChange={(e) => handleRoleChange(user.id, e.target.value, user.email)} disabled={updatingRole === user.id || current_user} className={`px-3 py-1 rounded-full text-sm font-medium border-0 cursor-pointer ${getRoleBadgeColor(user.role)} ${updatingRole === user.id ? 'opacity-50' : ''} ${current_user ? 'cursor-not-allowed opacity-50' : 'hover:opacity-80'}`}><option value="customer">Customer</option><option value="staff">Staff</option><option value="admin">Admin</option></select> : <span className="text-sm text-stone-400 italic"><Shield className="w-4 h-4 inline" /> Protected</span>}{updatingRole === user.id && <div className="w-4 h-4 border-2 border-[#c17817] border-t-transparent rounded-full animate-spin mt-1"></div>}</td>
             </tr>
           );
         })}
      </tbody></table></div></div>
      {totalPages > 1 && !loading && <div className="flex justify-center items-center gap-4 mt-6"><button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} className="p-2 text-stone-600 hover:text-[#c17817] disabled:text-stone-300"><ChevronLeft className="w-5 h-5" /></button><span className="text-sm text-stone-600">Page {currentPage} of {totalPages}</span><button onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="p-2 text-stone-600 hover:text-[#c17817] disabled:text-stone-300"><ChevronRight className="w-5 h-5" /></button></div>}
    </div>
  );
}