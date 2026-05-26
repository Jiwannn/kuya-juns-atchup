"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Wallet, Landmark, Save, Smartphone, Building2, DollarSign, RefreshCw } from "lucide-react";

interface PaymentSettings { id: number; gcash_number: string; gcash_name: string; bank_name: string; bank_account_name: string; bank_account_number: string; bank_account_type: string; cod_available: boolean; updated_at: string; }

export default function AdminPaymentSettings() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<PaymentSettings>({ id: 1, gcash_number: "0938 585 9744", gcash_name: "Febie M.", bank_name: "BDO", bank_account_name: "Kuya Jun's Atchup Sabaw", bank_account_number: "1234-5678-9012", bank_account_type: "Savings", cod_available: true, updated_at: new Date().toISOString() });

  const userEmail = session?.user?.email;
  const userRole = (session?.user as any)?.role;
  const isAdmin = userEmail === "febiemosura983@gmail.com" || userEmail === "superadmin@gmail.com" || userRole === 'admin';

  useEffect(() => {
    if (status === "loading") return;
    if (!session || !isAdmin) { router.push("/"); return; }
    fetchSettings();
  }, [session, status, router]);

  const fetchSettings = async () => { try { setLoading(true); const response = await fetch("/api/admin/payment-settings"); if (response.ok) { const data = await response.json(); setSettings(data); } } catch (error) { console.error("Error fetching payment settings:", error); } finally { setLoading(false); } };
  const handleSave = async () => { setSaving(true); try { const response = await fetch("/api/admin/payment-settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) }); if (response.ok) { alert("Payment settings updated!"); } else { alert("Failed to update settings"); } } catch (error) { alert("Error saving settings"); } finally { setSaving(false); } };

  if (loading) return <div className="min-h-screen bg-stone-50 flex items-center justify-center"><div className="loading-spinner"></div></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6"><div><h1 className="section-title">Payment Settings</h1><p className="text-stone-600 mt-1">Configure payment methods</p></div><div className="flex gap-2"><button onClick={fetchSettings} className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition flex items-center gap-2"><RefreshCw className="w-4 h-4" />Refresh</button><button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" />{saving ? "Saving..." : "Save Changes"}</button></div></div>
      <div className="card p-6 mb-6"><div className="flex items-center gap-3 mb-4"><Smartphone className="w-5 h-5 text-blue-600" /><h2 className="text-xl font-bold text-stone-800">GCash Settings</h2></div><div className="grid md:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-stone-700 mb-1">GCash Number</label><input type="text" value={settings.gcash_number} onChange={(e) => setSettings({...settings, gcash_number: e.target.value})} className="input-field" /></div><div><label className="block text-sm font-medium text-stone-700 mb-1">GCash Account Name</label><input type="text" value={settings.gcash_name} onChange={(e) => setSettings({...settings, gcash_name: e.target.value})} className="input-field" /></div></div></div>
      <div className="card p-6 mb-6"><div className="flex items-center gap-3 mb-4"><Building2 className="w-5 h-5 text-emerald-600" /><h2 className="text-xl font-bold text-stone-800">Bank Transfer</h2></div><div className="grid md:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-stone-700 mb-1">Bank Name</label><input type="text" value={settings.bank_name} onChange={(e) => setSettings({...settings, bank_name: e.target.value})} className="input-field" /></div><div><label className="block text-sm font-medium text-stone-700 mb-1">Account Type</label><select value={settings.bank_account_type} onChange={(e) => setSettings({...settings, bank_account_type: e.target.value})} className="input-field"><option value="Savings">Savings</option><option value="Checking">Checking</option></select></div><div><label className="block text-sm font-medium text-stone-700 mb-1">Account Name</label><input type="text" value={settings.bank_account_name} onChange={(e) => setSettings({...settings, bank_account_name: e.target.value})} className="input-field" /></div><div><label className="block text-sm font-medium text-stone-700 mb-1">Account Number</label><input type="text" value={settings.bank_account_number} onChange={(e) => setSettings({...settings, bank_account_number: e.target.value})} className="input-field" /></div></div></div>
      <div className="card p-6"><div className="flex items-center gap-3 mb-4"><DollarSign className="w-5 h-5 text-[#c17817]" /><h2 className="text-xl font-bold text-stone-800">Cash on Delivery</h2></div><div className="flex items-center gap-3 p-4 bg-[#f5e6d3] rounded-lg"><input type="checkbox" id="cod_available" checked={settings.cod_available} onChange={(e) => setSettings({...settings, cod_available: e.target.checked})} className="w-5 h-5 text-[#c17817]" /><label htmlFor="cod_available" className="text-sm font-medium text-stone-700">Enable Cash on Delivery</label></div></div>
    </div>
  );
}