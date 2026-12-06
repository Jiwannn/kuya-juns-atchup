"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, ArrowRight } from "lucide-react";

export default function PopularProducts() {
  const [products, setProducts] = useState<any[] | null>(null);

  useEffect(() => {
    (async () => {
      try {
        let res = await fetch("/api/products/popular?limit=8");
        if (!res.ok) res = await fetch("/api/products");
        const data = await res.json();
        setProducts((Array.isArray(data) ? data : []).filter((p: any) => p.is_available).slice(0, 3));
      } catch { setProducts([]); }
    })();
  }, []);

  if (products && products.length === 0) return null;

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
          <div>
            <p className="text-[#c17817] font-semibold flex items-center gap-1"><Flame className="w-4 h-4" />Customer favorites</p>
            <h2 className="text-3xl font-bold text-[#2d1810]">Popular Right Now</h2>
          </div>
          <Link href="/menu" className="text-[#c17817] font-semibold flex items-center gap-1 hover:underline">See full menu <ArrowRight className="w-4 h-4" /></Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(products ?? [1, 2, 3]).map((p: any, i: number) =>
            products === null ? (
              <div key={i} className="rounded-xl overflow-hidden border border-stone-200"><div className="skeleton h-64 rounded-none" /><div className="p-4 space-y-2"><div className="skeleton h-5 w-2/3" /><div className="skeleton h-4 w-1/3" /></div></div>
            ) : (
              <Link key={p.id} href="/menu" className="group bg-white rounded-xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
                
                {/* CHANGED: h-48 to h-64, added p-2, bg-stone-100, and object-contain */}
                <div className="h-64 bg-stone-100 p-2 flex items-center justify-center overflow-hidden">
                  {p.image_url ? (
                    <img 
                      src={p.image_url} 
                      alt={p.name} 
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">🍲</div>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs text-stone-500">{p.category}</span>
                    <h3 className="text-lg font-semibold text-[#2d1810] line-clamp-1">{p.name}</h3>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xl font-bold text-[#c17817]">₱{Number(p.price).toFixed(2)}</span>
                    <span className="text-sm font-semibold text-[#2d1810] flex items-center gap-1 group-hover:text-[#c17817]">Order now <ArrowRight className="w-4 h-4" /></span>
                  </div>
                </div>
                
              </Link>
            )
          )}
        </div>
      </div>
    </section>
  );
}