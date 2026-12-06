"use client";

import { useState, useEffect } from "react";
import { Star, MessageSquare } from "lucide-react";

interface PublicReview {
  id: number;
  rating: number;
  review: string;
  created_at: string;
  user_name: string;
  product_name: string;
  product_id: number;
}

export default function LatestReviews() {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/reviews/public?limit=6");
        const text = await res.text();
        const data = text ? JSON.parse(text) : { reviews: [] };
        setReviews(data.reviews || []);
      } catch {
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-stone-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-[#2d1810] mb-12">
            What Our Customers Say
          </h2>
          <p className="text-center text-stone-400">Loading reviews…</p>
        </div>
      </section>
    );
  }

  if (reviews.length === 0) return null; // hide the section if no approved reviews yet

  return (
    <section className="py-16 bg-stone-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center gap-3 mb-12">
          <MessageSquare className="w-8 h-8 text-[#c17817]" />
          <h2 className="text-3xl font-bold text-[#2d1810]">
            What Our Customers Say
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-xl shadow-md p-6 flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-[#f5e6d3] rounded-full flex items-center justify-center">
                    <span className="text-[#2d1810] font-semibold text-sm">
                      {r.user_name?.charAt(0) || "U"}
                    </span>
                  </div>
                  <span className="font-medium text-stone-800 text-sm">
                    {r.user_name}
                  </span>
                </div>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= r.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-stone-300"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs font-medium text-[#c17817] mb-2">
                {r.product_name}
              </p>

              <p className="text-stone-600 text-sm flex-1 line-clamp-4">
                {r.review || "(no comment)"}
              </p>

              <p className="text-xs text-stone-400 mt-3">
                {new Date(r.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}