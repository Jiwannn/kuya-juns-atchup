"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

export default function EditProduct() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({ name: "", description: "", price: "", category: "Packed Meals", image_url: "", is_available: true });

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (!isAdmin) { router.push("/"); return; }
    fetchProduct();
  }, [session, router, params.id]);

  const fetchProduct = async () => {
    try { const response = await fetch(`/api/products/${params.id}`); const data = await response.json(); setFormData({ name: data.name, description: data.description || "", price: data.price.toString(), category: data.category, image_url: data.image_url || "", is_available: data.is_available }); } catch (error) { console.error("Error fetching product:", error); } finally { setFetching(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try { await fetch(`/api/products/${params.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...formData, price: parseFloat(formData.price) }) }); router.push("/admin/products"); } catch (error) { console.error("Error updating product:", error); } finally { setLoading(false); }
  };

  if (fetching) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/products" className="text-[#c17817] hover:underline">← Back to Products</Link>
        <h1 className="section-title">Edit Product</h1>
      </div>
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm font-medium text-stone-700 mb-1">Product Name *</label><input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input-field" required /></div>
          <div><label className="block text-sm font-medium text-stone-700 mb-1">Description</label><textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows={3} className="input-field" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-stone-700 mb-1">Price *</label><input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="input-field" required /></div>
            <div><label className="block text-sm font-medium text-stone-700 mb-1">Category *</label><select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="input-field" required><option value="Packed Meals">Packed Meals</option><option value="Food Trays">Food Trays</option><option value="Catering">Catering</option></select></div>
          </div>
          <div><label className="block text-sm font-medium text-stone-700 mb-1">Image URL</label><input type="url" value={formData.image_url} onChange={(e) => setFormData({...formData, image_url: e.target.value})} className="input-field" /></div>
          <div className="flex items-center gap-2"><input type="checkbox" id="is_available" checked={formData.is_available} onChange={(e) => setFormData({...formData, is_available: e.target.checked})} className="w-4 h-4 text-[#c17817]" /><label htmlFor="is_available" className="text-sm font-medium text-stone-700">Available for ordering</label></div>
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "Updating..." : "Update Product"}</button>
        </form>
      </div>
    </div>
  );
}