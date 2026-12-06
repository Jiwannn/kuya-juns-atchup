"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Star, MessageSquare } from "lucide-react";
import ReviewCard from "./ReviewCard";
import ReviewModal from "./ReviewModal";

interface Review {
  id: number;
  user_name: string;
  rating: number;
  review: string;
  created_at: string;
}

export default function ProductReviews({
  productId,
  productName,
}: {
  productId: number;
  productName: string;
}) {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/reviews?product_id=${productId}`);
      const text = await res.text();
      const data = text ? JSON.parse(text) : { reviews: [] };
      setReviews(data.reviews || []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [productId]);

  const avg =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-stone-800 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-orange-600" />
          Reviews <span className="text-sm font-normal text-stone-500">({reviews.length}) · avg {avg}★</span>
        </h2>
        <button
          onClick={() => {
            if (!session) { window.location.href = "/auth/signin"; return; }
            setModalOpen(true);
          }}
          className="btn-primary text-sm"
        >
          Write a Review
        </button>
      </div>

      {loading ? (
        <p className="text-stone-400 text-sm">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-stone-400 text-sm">No approved reviews yet.</p>
      ) : (
        <div>
          {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
        </div>
      )}

      <ReviewModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        productId={productId}
        productName={productName}
        onSubmit={load}
      />
    </div>
  );
}