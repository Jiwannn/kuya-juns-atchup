"use client";

import { useState, useEffect } from "react";
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Smartphone, Building2, DollarSign, Save, RefreshCw } from "lucide-react";

const DEFAULT_CONTACT = { phone: "", email: "", address: "", business_hours: "", facebook: "#", instagram: "#", twitter: "#" };
const DEFAULT_PAYMENT = { gcash_number: "", gcash_name: "", bank_name: "", bank_account_name: "", bank_account_number: "", bank_account_type: "Savings", cod_available: true };

export default function AdminSettings() {
  const [contact, setContact] = useState<any>(DEFAULT_CONTACT);
  const [payment, setPayment] = useState<any>(DEFAULT_PAYMENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [c, p] = await Promise.all([fetch("/api/admin/contact-settings"), fetch("/api/admin/payment-settings")]);
      if (c.ok) setContact({ ...DEFAULT_CONTACT, ...(await c.json()) });
      if (p.ok) setPayment({ ...DEFAULT_PAYMENT, ...(await p.json()) });
    } catch { setMsg({ type: "err", text: "Failed to load settings" }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      const post = (url: string, body: any) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const [c, p] = await Promise.all([post("/api/admin/contact-settings", contact), post("/api/admin/payment-settings", payment)]);
      if (!c.ok || !p.ok) throw new Error();
      setMsg({ type: "ok", text: "Settings saved successfully!" });
      setTimeout(() => setMsg(null), 3000);
    } catch { setMsg({ type: "err", text: "Failed to save settings" }); }
    finally { setSaving(false); }
  };

  const field = (label: string, value: string, onChange: (v: string) => void, type = "text") => (
    <div><label className="block text-sm font-medium text-stone-700 mb-1">{label}</label>
      <input type={type} value={value || ""} onChange={(e) => onChange(e.target.value)} className="input-field" /></div>
  );

  if (loading) return <div className="p-12 text-center"><div className="loading-spinner mx-auto"></div></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div><h1 className="section-title">Settings</h1><p className="text-stone-600 mt-1">Business contact information and payment methods</p></div>
        <div className="flex gap-2">
          <button onClick={load} className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 flex items-center gap-2"><RefreshCw className="w-4 h-4" />Refresh</button>
          <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" />{saving ? "Saving..." : "Save Changes"}</button>
        </div>
      </div>

      {msg && <div className={`rounded-lg p-4 mb-6 border ${msg.type === "ok" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-red-50 border-red-200 text-red-700"}`}>{msg.text}</div>}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2"><Phone className="w-5 h-5 text-[#c17817]" />Contact Information</h2>
          {field("Phone Number", contact.phone, (v) => setContact({ ...contact, phone: v }))}
          {field("Email Address", contact.email, (v) => setContact({ ...contact, email: v }), "email")}
          {field("Address / Delivery Partners", contact.address, (v) => setContact({ ...contact, address: v }))}
          {field("Business Hours", contact.business_hours, (v) => setContact({ ...contact, business_hours: v }))}
          <div className="border-t pt-4 space-y-4">
            <h3 className="font-semibold">Social Media</h3>
            {field("Facebook URL", contact.facebook, (v) => setContact({ ...contact, facebook: v }))}
            {field("Instagram URL", contact.instagram, (v) => setContact({ ...contact, instagram: v }))}
            {field("Twitter URL", contact.twitter, (v) => setContact({ ...contact, twitter: v }))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6 space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Smartphone className="w-5 h-5 text-blue-600" />GCash</h2>
            {field("GCash Number", payment.gcash_number, (v) => setPayment({ ...payment, gcash_number: v }))}
            {field("GCash Account Name", payment.gcash_name, (v) => setPayment({ ...payment, gcash_name: v }))}
          </div>
          <div className="card p-6 space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2"><Building2 className="w-5 h-5 text-emerald-600" />Bank Transfer</h2>
            {field("Bank Name", payment.bank_name, (v) => setPayment({ ...payment, bank_name: v }))}
            <div><label className="block text-sm font-medium text-stone-700 mb-1">Account Type</label>
              <select value={payment.bank_account_type} onChange={(e) => setPayment({ ...payment, bank_account_type: e.target.value })} className="input-field"><option value="Savings">Savings</option><option value="Checking">Checking</option></select></div>
            {field("Account Name", payment.bank_account_name, (v) => setPayment({ ...payment, bank_account_name: v }))}
            {field("Account Number", payment.bank_account_number, (v) => setPayment({ ...payment, bank_account_number: v }))}
          </div>
          <div className="card p-6">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-3"><DollarSign className="w-5 h-5 text-[#c17817]" />Cash on Delivery</h2>
            <label className="flex items-center gap-3 p-4 bg-[#f5e6d3] rounded-lg cursor-pointer">
              <input type="checkbox" checked={!!payment.cod_available} onChange={(e) => setPayment({ ...payment, cod_available: e.target.checked })} className="w-5 h-5" />
              <span className="text-sm font-medium text-stone-700">Enable Cash on Delivery (checkout blocks cash orders when this is off)</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
