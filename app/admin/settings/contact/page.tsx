"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Save, RefreshCw, AlertCircle } from "lucide-react";

interface ContactSettings { id: number; phone: string; email: string; address: string; business_hours: string; facebook: string; instagram: string; twitter: string; updated_at: string; }

export default function AdminContactSettings() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [settings, setSettings] = useState<ContactSettings>({ id: 1, phone: "0938 585 9744", email: "febiemosura983@gmail.com", address: "Available on FoodPanda & GrabFood", business_hours: "Monday - Sunday, 9:00 AM - 9:00 PM", facebook: "#", instagram: "#", twitter: "#", updated_at: new Date().toISOString() });

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "loading") return;
    if (!session || !isAdmin) { router.push("/"); return; }
    fetchSettings();
  }, [session, status, router]);

  const fetchSettings = async () => {
    try { setLoading(true); setError(null); const response = await fetch("/api/admin/contact-settings"); if (!response.ok) throw new Error("Failed to fetch settings"); const data = await response.json(); setSettings({ id: data.id || 1, phone: data.phone || "0938 585 9744", email: data.email || "febiemosura983@gmail.com", address: data.address || "Available on FoodPanda & GrabFood", business_hours: data.business_hours || "Monday - Sunday, 9:00 AM - 9:00 PM", facebook: data.facebook || "#", instagram: data.instagram || "#", twitter: data.twitter || "#", updated_at: data.updated_at || new Date().toISOString() }); } catch (error) { setError("Failed to load contact settings"); } finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true); setError(null); setSuccess(false);
    try { const response = await fetch("/api/admin/contact-settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) }); if (!response.ok) throw new Error("Failed to save settings"); setSuccess(true); setTimeout(() => setSuccess(false), 3000); } catch (error) { setError("Failed to save settings"); } finally { setSaving(false); }
  };

  if (loading) return <div className="min-h-screen bg-stone-50 flex items-center justify-center"><div className="loading-spinner"></div></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6"><div><h1 className="section-title">Contact Settings</h1><p className="text-stone-600 mt-1">Configure your business contact information</p></div><div className="flex gap-2"><button onClick={fetchSettings} className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition flex items-center gap-2"><RefreshCw className="w-4 h-4" />Refresh</button><button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" />{saving ? "Saving..." : "Save Changes"}</button></div></div>
      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-red-700">{error}</p></div>}
      {success && <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6 flex items-center gap-3"><div className="w-5 h-5 text-emerald-500">✓</div><p className="text-emerald-700">Settings saved successfully!</p></div>}
      <div className="card p-8">
        <div className="space-y-6">
          <div className="flex items-start gap-4 p-4 bg-[#f5e6d3] rounded-xl"><div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0"><Phone className="w-5 h-5 text-[#2d1810]" /></div><div className="flex-1"><label className="block text-sm font-medium text-stone-700 mb-1">Phone Number</label><input type="text" value={settings.phone} onChange={(e) => setSettings({...settings, phone: e.target.value})} className="input-field" /></div></div>
          <div className="flex items-start gap-4 p-4 bg-[#f5e6d3] rounded-xl"><div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0"><Mail className="w-5 h-5 text-[#2d1810]" /></div><div className="flex-1"><label className="block text-sm font-medium text-stone-700 mb-1">Email Address</label><input type="email" value={settings.email} onChange={(e) => setSettings({...settings, email: e.target.value})} className="input-field" /></div></div>
          <div className="flex items-start gap-4 p-4 bg-[#f5e6d3] rounded-xl"><div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0"><MapPin className="w-5 h-5 text-[#2d1810]" /></div><div className="flex-1"><label className="block text-sm font-medium text-stone-700 mb-1">Address</label><input type="text" value={settings.address} onChange={(e) => setSettings({...settings, address: e.target.value})} className="input-field" /></div></div>
          <div className="flex items-start gap-4 p-4 bg-[#f5e6d3] rounded-xl"><div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0"><Clock className="w-5 h-5 text-[#2d1810]" /></div><div className="flex-1"><label className="block text-sm font-medium text-stone-700 mb-1">Business Hours</label><input type="text" value={settings.business_hours} onChange={(e) => setSettings({...settings, business_hours: e.target.value})} className="input-field" /></div></div>
        </div>
      </div>
    </div>
  );
}