"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Edit, Trash2, Plus, Eye } from "lucide-react";
import Link from "next/link";

interface Product { id: number; name: string; description: string; price: number; category: string; is_available: boolean; image_url: string; }

export default function AdminProducts() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/auth/signin"); }
    fetchProducts();
  }, [status, router]);

  const fetchProducts = async () => {
    try { const response = await fetch("/api/products"); const data = await response.json(); setProducts(data); } catch (error) { console.error("Error fetching products:", error); } finally { setLoading(false); }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this product?")) { try { await fetch(`/api/products/${id}`, { method: "DELETE" }); fetchProducts(); } catch (error) { console.error("Error deleting product:", error); } }
  };

  const handleToggleAvailability = async (id: number, currentStatus: boolean) => {
    try { await fetch(`/api/products/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_available: !currentStatus }) }); fetchProducts(); } catch (error) { console.error("Error updating product:", error); }
  };

  if (!isAdmin) return <div>Access Denied</div>;
  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="section-title">Manage Products</h1>
        <Link href="/admin/products/new" className="btn-primary flex items-center gap-2"><Plus className="w-5 h-5" />Add New Product</Link>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-[#f5e6d3]">
            <tr><th className="px-6 py-3 text-left">Image</th><th className="px-6 py-3 text-left">Name</th><th className="px-6 py-3 text-left">Category</th><th className="px-6 py-3 text-left">Price</th><th className="px-6 py-3 text-left">Status</th><th className="px-6 py-3 text-left">Actions</th></tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b hover:bg-stone-50">
                <td className="px-6 py-4"><div className="w-12 h-12 bg-stone-100 rounded overflow-hidden">{product.image_url && <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />}</div></td>
                <td className="px-6 py-4 font-semibold">{product.name}</td>
                <td className="px-6 py-4">{product.category}</td>
                <td className="px-6 py-4">₱{Number(product.price).toFixed(2)}</td>
                <td className="px-6 py-4"><button onClick={() => handleToggleAvailability(product.id, product.is_available)} className={`badge ${product.is_available ? "badge-success" : "badge-error"}`}>{product.is_available ? "Available" : "Unavailable"}</button></td>
                <td className="px-6 py-4"><div className="flex gap-2">
                  <Link href={`/admin/products/${product.id}`} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit className="w-5 h-5" /></Link>
                  <Link href={`/menu/${product.id}`} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded" target="_blank"><Eye className="w-5 h-5" /></Link>
                  <button onClick={() => handleDelete(product.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-5 h-5" /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}