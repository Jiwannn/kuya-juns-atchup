"use client";

import Image from "next/image";
import { ShoppingCart } from "lucide-react";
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

export default function ProductCard({
  product,
  onOpen,
}: {
  product: Product;
  onOpen: (p: Product) => void;
}) {
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1,
    });
  };

  return (
    <div
      onClick={() => onOpen(product)}
      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition cursor-pointer flex flex-col"
    >
      {/* 
        CHANGED: 
        1. h-56 to h-64 (taller image box)
        2. Removed p-2 (no more padding)
        3. object-contain to object-cover (fills the whole box)
        4. object-top (keeps the top of the poster visible, crops the bottom)
      */}
      <div className="relative h-64 bg-stone-100">
        {product.image_url ? (
          <Image 
            src={product.image_url} 
            alt={product.name} 
            fill 
            className="object-cover object-top" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-orange-400 text-4xl font-bold bg-orange-50">
            {product.name.charAt(0)}
          </div>
        )}
        
        {!product.is_available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm z-10">
            <span className="text-white font-bold text-lg tracking-wider">UNAVAILABLE</span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <span className="inline-block text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full mb-2 w-fit">
          {product.category}
        </span>
        <h3 className="text-lg font-bold text-stone-800 mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-sm text-stone-500 line-clamp-2 mb-3">{product.description || "No description provided."}</p>
      </div>

      <div className="px-4 pb-4 mt-auto flex items-center justify-between gap-2 border-t border-stone-100 pt-3">
        <p className="text-xl font-bold text-orange-600">₱{Number(product.price).toFixed(2)}</p>
        <button
          onClick={handleAddToCart}
          disabled={!product.is_available}
          className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition ${
            product.is_available
              ? "bg-orange-600 text-white hover:bg-orange-700 shadow-sm"
              : "bg-stone-200 text-stone-400 cursor-not-allowed"
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          Add
        </button>
      </div>
    </div>
  );
}