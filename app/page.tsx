"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Users, Truck, UtensilsCrossed, ClipboardCheck, PartyPopper, ArrowRight, Send, Phone, Mail } from "lucide-react";
import LatestReviews from "@/components/LatestReviews";
import PopularProducts from "@/components/PopularProducts";
import { useContactSettings } from "@/lib/useContactSettings";

const features = [
  { icon: ShoppingBag, title: "Unbeatable Value", text: "Premium quality meals at prices that won't break the bank." },
  { icon: Users, title: "Authentic Home-Cooking", text: "Recipes perfected over a decade, bringing warmth to every bite." },
  { icon: Truck, title: "Seamless Delivery", text: "Hot and fresh meals delivered fast via FoodPanda and GrabFood." },
];

const steps = [
  { icon: UtensilsCrossed, title: "Browse & Select", text: "Explore our curated menu of signature Atchup Sabaw dishes." },
  { icon: ClipboardCheck, title: "Secure Checkout", text: "Effortless ordering with flexible payment and delivery options." },
  { icon: PartyPopper, title: "Savor the Flavor", text: "Track your order in real-time and enjoy your meal." },
];

export default function Home() {
  const contact = useContactSettings();
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 font-sans">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#2d1810]">
        {/* Subtle background elements */}
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 mix-blend-overlay"></div>
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-[#c17817]/20 blur-[100px]" />
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full bg-[#c17817]/10 blur-[100px]" />
        
        <div className="relative container mx-auto px-6 py-24 lg:py-32 grid lg:grid-cols-2 gap-16 items-center">
          
          <div className="text-white space-y-6 z-10">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium tracking-wide backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-[#c17817] animate-pulse"></span>
              Serving the community since 2010
            </span>
            
            <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.1] tracking-tight">
              Kuya Jun's <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c17817] to-[#e89b3a]">
                Atchup Sabaw
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-stone-300 max-w-lg leading-relaxed">
              Experience the comforting taste of home-cooked packed meals and signature food trays, crafted with love and delivered fresh to your door.
            </p>
            
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link 
                href="/menu" 
                className="bg-[#c17817] text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#a06815] transition-all duration-300 shadow-[0_0_20px_rgba(193,120,23,0.4)] hover:shadow-[0_0_30px_rgba(193,120,23,0.6)] hover:-translate-y-0.5 flex items-center gap-2"
              >
                Order Now <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                href="/catering" 
                className="bg-white/5 border border-white/20 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition-all duration-300 backdrop-blur-sm"
              >
                Catering Services
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="hidden lg:grid grid-cols-2 gap-4 z-10">
            {[
              { value: "2010", label: "Cooking since" },
              { value: "3", label: "Payment options" },
              { value: "2", label: "Delivery apps" },
              { value: "Events", label: "Catering available" },
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-colors">
                <p className="text-4xl font-black text-[#c17817] mb-1">{stat.value}</p>
                <p className="text-sm font-medium text-stone-300 uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-24 bg-white relative">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#2d1810] mb-4">Why Choose Us?</h2>
            <p className="text-stone-500 text-lg">We serve satisfaction in every bite, ensuring top-tier quality and affordability.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, text }, i) => (
              <div key={i} className="group bg-stone-50 rounded-3xl p-8 text-center border border-stone-100 hover:border-[#c17817]/30 hover:shadow-xl hover:shadow-[#c17817]/5 transition-all duration-300">
                <div className="bg-white w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                  <Icon className="w-10 h-10 text-[#c17817]" />
                </div>
                <h3 className="text-xl font-bold text-[#2d1810] mb-3">{title}</h3>
                <p className="text-stone-600 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PopularProducts />

      {/* HOW IT WORKS */}
      <section className="py-24 bg-stone-50 border-y border-stone-200/50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-[#2d1810] mb-16">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-10 left-[15%] right-[15%] h-[2px] bg-stone-200 z-0"></div>
            
            {steps.map(({ icon: Icon, title, text }, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-white border-4 border-stone-50 shadow-md flex items-center justify-center mb-6">
                  <Icon className="w-8 h-8 text-[#c17817]" />
                </div>
                <h3 className="font-bold text-xl text-[#2d1810] mb-3">{title}</h3>
                <p className="text-stone-600 max-w-[250px]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PUBLIC REVIEWS */}
      <div className="bg-white py-12">
        <LatestReviews />
      </div>

      {/* CATERING CTA */}
      <section className="py-20 bg-[#2d1810] relative overflow-hidden">
        <div className="absolute inset-0 bg-[#c17817]/5 pattern-diagonal-lines"></div>
        <div className="container mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white">Planning an event?</h2>
          <p className="text-stone-300 mb-8 max-w-2xl mx-auto text-lg">
            From intimate birthdays to grand corporate gatherings, let us handle the food. Tell us your requirements and we'll craft the perfect menu for your budget.
          </p>
          <Link 
            href="/catering" 
            className="inline-flex items-center gap-2 bg-[#c17817] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#a06815] transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            Request a Catering Quote <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-24 bg-stone-50">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-stone-100 grid lg:grid-cols-5">
            
            {/* Contact Info (Left Side) */}
            <div className="bg-[#2d1810] p-10 lg:p-12 lg:col-span-2 text-white flex flex-col justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-4">Get in Touch</h2>
                <p className="text-stone-300 mb-8 leading-relaxed">
                  Whether you have a question about our menu, need help with an order, or want to plan an event, our team is ready to assist you.
                </p>
                <div className="space-y-6">
                  <div className="flex items-center gap-4 text-stone-300">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-[#c17817]" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-stone-400 mb-1">Call us</p>
                      <p className="font-medium">{contact.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-stone-300">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-[#c17817]" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-stone-400 mb-1">Email us</p>
                      <p className="font-medium break-words">{contact.email}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-12 pt-8 border-t border-white/10">
                <p className="text-sm text-stone-400">Available {contact.business_hours}</p>
              </div>
            </div>

            {/* Form (Right Side) */}
            <div className="p-10 lg:p-12 lg:col-span-3">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-stone-700">Name</label>
                    <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c17817] transition-all" placeholder="Juan Dela Cruz" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-stone-700">Email</label>
                    <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c17817] transition-all" placeholder="juan@example.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-stone-700">Subject</label>
                  <input required type="text" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c17817] transition-all" placeholder="How can we help?" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-stone-700">Message</label>
                  <textarea required rows={5} value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="w-full px-4 py-3 rounded-lg border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c17817] transition-all resize-none" placeholder="Write your message here..." />
                </div>

                {status === "success" && <p className="text-emerald-600 font-medium bg-emerald-50 p-3 rounded-lg border border-emerald-200">Message sent successfully! We'll get back to you soon.</p>}
                {status === "error" && <p className="text-red-600 font-medium bg-red-50 p-3 rounded-lg border border-red-200">Failed to send message. Please try again.</p>}

                <button disabled={status === "loading"} type="submit" className="w-full bg-[#2d1810] text-white px-6 py-4 rounded-xl font-bold hover:bg-[#1a0e09] transition-all flex justify-center items-center gap-2 disabled:opacity-70 shadow-md hover:shadow-lg">
                  <Send className="w-5 h-5" />
                  {status === "loading" ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}