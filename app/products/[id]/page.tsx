import ProductReviews from "@/components/ProductReviews";
import sql from "@/lib/db/neon";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const id = parseInt(params.id, 10);
  if (isNaN(id)) notFound();

  const rows = await sql`
    SELECT id, name, description, price, category, image_url, is_available
    FROM products WHERE id = ${id}
  `;
  if (rows.length === 0) notFound();
  const p = rows[0];

  return (
    <div className="min-h-screen bg-orange-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        
        {/* Back Button */}
        <Link href="/menu" className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-800 font-medium mb-6 transition">
          <ArrowLeft className="w-5 h-5" /> Back to Menu
        </Link>

        {/* Product Details Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden mb-8">
          <div className="grid md:grid-cols-2 gap-8 p-6 md:p-8 items-center">
            
            {/* Image Section */}
            <div className="relative h-72 md:h-96 bg-stone-100 rounded-xl overflow-hidden flex items-center justify-center p-2">
              {p.image_url ? (
                <Image 
                  src={p.image_url} 
                  alt={p.name} 
                  fill 
                  className="object-contain drop-shadow-md" 
                />
              ) : (
                <div className="text-orange-300 text-6xl font-bold">
                  {p.name.charAt(0)}
                </div>
              )}
              {!p.is_available && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                  <span className="text-white font-bold text-xl tracking-wider">UNAVAILABLE</span>
                </div>
              )}
            </div>

            {/* Text Section */}
            <div>
              <span className="inline-block text-xs font-bold text-orange-600 bg-orange-100 px-3 py-1 rounded-full mb-4">
                {p.category}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-stone-800 mb-2">{p.name}</h1>
              <p className="text-3xl font-bold text-orange-600 mb-6">
                ₱{Number(p.price).toFixed(2)}
              </p>
              <div className="prose prose-stone text-stone-600 mb-8">
                <p>{p.description || "No description available for this item."}</p>
              </div>
              
              {!p.is_available && (
                <p className="text-red-600 font-medium bg-red-50 p-3 rounded-lg inline-block">
                  This item is currently unavailable.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 md:p-8">
          <ProductReviews productId={p.id} productName={p.name} />
        </div>

      </div>
    </div>
  );
}