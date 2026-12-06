"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { X, Star, ShoppingCart, MessageSquare } from "lucide-react";
import Image from "next/image";
import { useCart } from "@/context/CartContext";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
}

interface Review {
  id: number;
  user_name: string;
  rating: number;
  review: string;
  created_at: string;
}

export default function ProductModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { data: session } = useSession();
  const { addItem } = useCart();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [formErr, setFormErr] = useState<string | null>(null);

  const loadReviews = async () => {
    try {
      setLoadingReviews(true);
      const res = await fetch(`/api/reviews?product_id=${product.id}`);
      const text = await res.text();
      const data = text ? JSON.parse(text) : { reviews: [] };
      setReviews(data.reviews || []);
    } catch {
      setReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [product.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) { setFormErr("Please sign in to review."); return; }
    if (rating === 0) { setFormErr("Please pick a rating."); return; }

    setSubmitting(true); setFormErr(null); setFormMsg(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          rating,
          review: reviewText,
        }),
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (res.ok) {
        setFormMsg("Thanks! Your review is pending admin approval.");
        setRating(0);
        setReviewText("");
      } else {
        setFormErr(data.error || "Failed to submit review");
      }
    } catch {
      setFormErr("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const addAndClose = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1,
    });
    onClose();
  };

  const avg =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
          <div>
            <h2 className="text-xl font-bold text-stone-800">{product.name}</h2>
            <span className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
              {product.category}
            </span>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Top Section: Image & Details */}
          <div className="flex flex-col sm:flex-row gap-6">
            
            {/* CHANGED: Larger image box (w-40 h-40), bg-stone-100, object-contain */}
            <div className="relative w-full sm:w-40 h-48 sm:h-40 bg-stone-100 rounded-lg overflow-hidden flex-shrink-0 p-2">
              {product.image_url ? (
                <Image 
                  src={product.image_url} 
                  alt={product.name} 
                  fill 
                  className="object-contain" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-orange-400 text-4xl font-bold">
                  {product.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="flex-1">
              <p className="text-2xl font-bold text-orange-600">
                ₱{Number(product.price).toFixed(2)}
              </p>
              <p className="text-sm text-stone-600 mt-2">{product.description || "No description provided."}</p>
              
              {!product.is_available && (
                <p className="text-red-600 text-sm mt-2 font-medium">Currently unavailable</p>
              )}
              
              <button
                onClick={addAndClose}
                disabled={!product.is_available}
                className={`mt-4 flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium w-full sm:w-auto transition ${
                  product.is_available
                    ? "bg-orange-600 text-white hover:bg-orange-700 shadow-sm"
                    : "bg-stone-200 text-stone-400 cursor-not-allowed"
                }`}
              >
                <ShoppingCart className="w-4 h-4" /> Add to Cart
              </button>
            </div>
          </div>

          {/* Reviews Section */}
          <div>
            <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4 text-orange-600" />
              Reviews <span className="text-sm font-normal text-stone-500">({reviews.length}) · avg {avg}★</span>
            </h3>

            {loadingReviews ? (
              <p className="text-stone-400 text-sm">Loading...</p>
            ) : reviews.length === 0 ? (
              <p className="text-stone-400 text-sm">No approved reviews yet.</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {reviews.map((r) => (
                  <div key={r.id} className="bg-stone-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-stone-700">{r.user_name}</span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${s <= r.rating ? "fill-amber-400 text-amber-400" : "text-stone-300"}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-stone-600">{r.review}</p>
                    <p className="text-xs text-stone-400 mt-1">
                      {new Date(r.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write Review Form */}
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold text-stone-800 mb-3">Write a Review</h3>

            {!session ? (
              <p className="text-sm text-stone-500 bg-stone-50 p-3 rounded-lg">
                <a href="/auth/signin" className="text-orange-600 underline font-medium">Sign in</a> to leave a review.
              </p>
            ) : (
              <form onSubmit={submitReview} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Your rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                      >
                        <Star
                          className={`w-8 h-8 transition ${
                            star <= (hoverRating || rating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-stone-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  required
                  placeholder="What did you think of this dish?"
                  className="w-full px-4 py-3 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <p className="text-xs text-stone-400 text-right">{reviewText.length}/1000</p>

                {formErr && <p className="text-red-600 text-sm">{formErr}</p>}
                {formMsg && <p className="text-emerald-600 text-sm">{formMsg}</p>}

                <button
                  type="submit"
                  disabled={submitting || rating === 0}
                  className="bg-orange-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-orange-700 transition disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
                <p className="text-xs text-stone-400">Reviews appear publicly after admin approval.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}