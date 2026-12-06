"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import ImageUpload from "@/components/ImageUpload";

export default function EditProduct() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({ name: "", description: "", price: "", category: "Packed Meals", image_url: "", is_available: true });

  const email = session?.user?.email;
  const role = (session?.user as any)?.role;
  const isAdmin = email === "febiemosura983@gmail.com" || email === "superadmin@gmail.com" || role === "admin";

  useEffect(() => {
    if (status === "loading") return;
    if (!isAdmin) { router.push("/"); return; }
    (async () => {
      try {
        const res = await fetch(`/api/products/${params.id}`);
        const d = await res.json();
        setFormData({ name: d.name, description: d.description || "", price: String(d.price), category: d.category || "Packed Meals", image_url: d.image_url || "", is_available: d.is_available });
      } catch { setError("Failed to load product"); } finally { setFetching(false); }
    })();
  }, [status, isAdmin, router, params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    const price = parseFloat(formData.price);
    if (!(price > 0)) { setError("Price must be greater than 0"); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${params.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...formData, price }) });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Failed to update product"); }
      router.push("/admin/products");
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  if (fetching) return <div className="p-12 text-center"><div className="loading-spinner mx-auto"></div></div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/products" className="text-[#c17817] hover:underline">← Back to Products</Link>
        <h1 className="section-title">Edit Product</h1>
      </div>
      <div className="card p-6 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <ImageUpload value={formData.image_url} onChange={(v) => setFormData({ ...formData, image_url: v })} />
          <div><label className="block text-sm font-medium text-stone-700 mb-1">Product Name *</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field" required /></div>
          <div><label className="block text-sm font-medium text-stone-700 mb-1">Description</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} className="input-field" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-stone-700 mb-1">Price *</label><input type="number" step="0.01" min="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="input-field" required /></div>
            <div><label className="block text-sm font-medium text-stone-700 mb-1">Category *</label>
              <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="input-field" required>
                <option value="Packed Meals">Packed Meals</option><option value="Food Trays">Food Trays</option><option value="Catering">Catering</option><option value="Beverages">Beverages</option>
              </select></div>
          </div>
          <div className="flex items-center gap-2"><input type="checkbox" id="is_available" checked={formData.is_available} onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })} className="w-4 h-4" /><label htmlFor="is_available" className="text-sm font-medium text-stone-700">Available for ordering</label></div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "Updating..." : "Update Product"}</button>
        </form>
      </div>
    </div>
  );
}
