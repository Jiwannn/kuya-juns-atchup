"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Star, CheckCircle, XCircle, Trash2, RefreshCw, AlertCircle } from "lucide-react";
import Link from "next/link";

interface Review {
  id: number;
  user_name: string;
  product_name: string;
  rating: number;
  review: string;
  is_approved: boolean;
  created_at: string;
}

export default function AdminReviews() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "loading") return;
    if (!session || !isAdmin) { router.push("/"); return; }
    fetchReviews();
  }, [session, status, router, filter]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError(null);

      const statusParam = filter === 'all' ? '' : `?status=${filter}`;
      const response = await fetch(`/api/admin/reviews${statusParam}`);

      const text = await response.text();
      if (!response.ok) throw new Error(text || `HTTP ${response.status}`);
      if (!text) { setReviews([]); return; }

      const data = JSON.parse(text);
      setReviews(data.reviews || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setError(error instanceof Error ? error.message : "Failed to load reviews");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleApprove = async (id: number) => {
    setProcessingId(id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_approved: true }),
      });
      const text = await response.text();
      if (response.ok) {
        fetchReviews();
      } else {
        const data = text ? JSON.parse(text) : {};
        setError(data.error || "Failed to approve review");
      }
    } catch (error) {
      setError("Error approving review");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this review?")) return;
    setProcessingId(id);
    try {
      const response = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      const text = await response.text();
      if (response.ok) {
        fetchReviews();
      } else {
        const data = text ? JSON.parse(text) : {};
        setError(data.error || "Failed to delete review");
      }
    } catch (error) {
      setError("Error deleting review");
    } finally {
      setProcessingId(null);
    }
  };

  const handleRefresh = () => { setRefreshing(true); fetchReviews(); };

  const getStarRating = (rating: number) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`w-4 h-4 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'}`} />
      ))}
    </div>
  );

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center"><div className="loading-spinner"></div></div>;

  if (!session || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md p-8 card">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-stone-600">Only administrators can view reviews.</p>
          <Link href="/" className="inline-block mt-4 btn-primary">Go to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-stone-800">Review Management</h1>
          <p className="text-stone-500 mt-1">Approve or reject customer reviews</p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing} className="px-4 py-2 bg-[#f5e6d3] text-[#2d1810] rounded-lg hover:bg-[#e8d5b8] transition flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500" /><p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="flex gap-2 mb-6">
        {(['pending', 'approved', 'all'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg transition ${filter === f ? 'bg-[#c17817] text-white' : 'bg-stone-100 hover:bg-stone-200'}`}>
            {f === 'pending' ? 'Pending Approval' : f === 'approved' ? 'Approved' : 'All Reviews'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card p-12 text-center"><div className="loading-spinner mx-auto mb-4"></div><p className="text-stone-500">Loading reviews...</p></div>
      ) : reviews.length === 0 ? (
        <div className="card p-12 text-center">
          <Star className="w-16 h-16 text-stone-300 mx-auto mb-4" />
          <p className="text-stone-500 text-lg">No reviews found</p>
          <p className="text-sm text-stone-400 mt-2">{filter === 'pending' ? 'No pending reviews' : filter === 'approved' ? 'No approved reviews yet' : 'No reviews in the system'}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="card p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-stone-800">{review.product_name || 'Unknown Product'}</h3>
                  <p className="text-sm text-stone-500">by {review.user_name || 'Anonymous'}</p>
                </div>
                <div className="flex items-center gap-2">
                  {getStarRating(review.rating)}
                  <span className="text-sm font-medium text-stone-700 ml-2">{review.rating}/5</span>
                </div>
              </div>
              <p className="text-stone-600 mb-4">{review.review}</p>
              <div className="flex justify-between items-center text-sm">
                <span className="text-stone-400">{new Date(review.created_at).toLocaleDateString()}</span>
                <div className="flex gap-2">
                  {!review.is_approved && (
                    <>
                      <button onClick={() => handleApprove(review.id)} disabled={processingId === review.id} className="flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition disabled:opacity-50">
                        {processingId === review.id ? <div className="w-4 h-4 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin"></div> : <CheckCircle className="w-4 h-4" />}Approve
                      </button>
                      <button onClick={() => handleDelete(review.id)} disabled={processingId === review.id} className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition disabled:opacity-50">
                        {processingId === review.id ? <div className="w-4 h-4 border-2 border-red-700 border-t-transparent rounded-full animate-spin"></div> : <XCircle className="w-4 h-4" />}Reject
                      </button>
                    </>
                  )}
                  {review.is_approved && (
                    <span className="flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg"><CheckCircle className="w-4 h-4" />Approved</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}