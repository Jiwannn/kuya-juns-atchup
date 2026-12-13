
import Link from "next/link";
import { Heart, Award, ChefHat, Leaf, Flame, Sparkles, Store, Truck, UtensilsCrossed, Smartphone, ArrowRight } from "lucide-react";
import ContactStrip from "@/components/ContactStrip";

const journey = [
  { icon: UtensilsCrossed, when: "2007", title: "A small kitchen", text: "Kuya Jun decides to share his family's secret Atchup Sabaw recipe with the neighborhood." },
  { icon: Store, when: "Growing", title: "From sari-sari store to local eatery", text: "A small sari-sari store venture grows into a beloved eatery known for hearty, flavorful and affordable meals." },
  { icon: Truck, when: "Reaching more homes", title: "Catering and delivery", text: "We start catering events and bring our meals to more tables through FoodPanda and GrabFood." },
  { icon: Smartphone, when: "Today", title: "Order online", text: "Order packed meals and food trays on this website, pay by GCash, bank transfer or cash on delivery, and get your receipt." },
];

const pillars = [
  { icon: Leaf, title: "Fresh ingredients", text: "We start with fresh ingredients, because good Atchup Sabaw starts in the market." },
  { icon: Flame, title: "Traditional cooking", text: "Time-tested cooking methods keep every pot tasting like it did in our first kitchen." },
  { icon: Heart, title: "A whole lot of love", text: "Every dish is prepared as if we're cooking for our own family." },
];

const values = [
  { icon: Heart, title: "Our Mission", text: "To provide delicious, affordable, and high-quality Filipino meals that bring families and communities together." },
  { icon: Award, title: "Our Vision", text: "To be the most loved and trusted Atchup Sabaw brand in the Philippines, known for quality and authentic taste." },
  { icon: ChefHat, title: "Our Promise", text: "Fresh ingredients, consistent quality, and service with a smile in every order, every time." },
];

const team = [
  { initials: "KJ", name: "Kuya Jun", role: "Founder & Head Chef", text: "The mastermind behind our family's secret Atchup Sabaw recipe." },
  { initials: "FM", name: "Febie Mosura", role: "Operations Manager", text: "Ensuring every order is perfect and every customer is satisfied." },
  { initials: "🍲", name: "Our Kitchen & Delivery Crew", role: "The people behind every order", text: "Cooking, packing and delivering with care every single day." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2d1810] via-[#3d2218] to-[#5c3a2e]">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#c17817]/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-[#c17817]/10 blur-3xl" />
        <div className="relative container mx-auto px-4 py-24 text-center text-white">
          <span className="inline-block bg-white/10 border border-white/20 rounded-full px-4 py-1 text-sm mb-5">
            Since 2007
          </span>
          <h1 className="text-5xl md:text-6xl font-bold mb-4">About Us</h1>
          <p className="text-xl text-stone-300 max-w-2xl mx-auto">
            Serving authentic Atchup Sabaw with love and tradition.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-[#2d1810] mb-10 text-center">
            Our Story
          </h2>
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden grid md:grid-cols-2">
            <div
              className="min-h-[320px] bg-[#f5e6d3] bg-cover bg-center"
              style={{
                backgroundImage: "url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80')"
              }}
              role="img"
              aria-label="Home-cooked Filipino dishes"
            />
            <div className="p-8 md:p-10 space-y-5 text-stone-600 leading-relaxed">
              <p>
                It all started in a small kitchen in 2007, when Kuya Jun decided to share his family's secret recipe for Atchup Sabaw with the neighborhood. What began as a small sari-sari store venture quickly grew into a beloved local eatery known for its hearty, flavorful, and affordable meals.
              </p>
              <p>
                Today, Kuya Jun's Atchup Sabaw has become a go-to destination for those craving authentic, home-cooked Filipino comfort food. We've served thousands of happy customers, catered countless events, and maintained the same quality and love in every serving.
              </p>
              <p className="text-[#2d1810] font-medium border-l-4 border-[#c17817] pl-4">
                Our secret? Simple: fresh ingredients, traditional cooking methods, and a whole lot of love.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Journey */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-[#2d1810] mb-12 text-center">
            Our Journey
          </h2>
          <div className="max-w-3xl mx-auto relative">
            <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-[#f5e6d3]" />
            <ul className="space-y-10">
              {journey.map(({ icon: Icon, when, title, text }) => (
                <li key={title} className="relative pl-20">
                  <span className="absolute left-0 top-0 w-12 h-12 rounded-full bg-[#2d1810] flex items-center justify-center shadow-md ring-4 ring-white">
                    <Icon className="w-6 h-6 text-[#c17817]" />
                  </span>
                  <p className="text-sm font-semibold text-[#c17817] uppercase tracking-wide">
                    {when}
                  </p>
                  <h3 className="text-xl font-bold text-[#2d1810]">{title}</h3>
                  <p className="text-stone-600">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* What goes into every serving */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-[#2d1810] mb-3 text-center">
            What Goes Into Every Serving
          </h2>
          <p className="text-center text-stone-500 mb-12 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-[#c17817]" />
            The three things we never skip
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-white rounded-2xl p-8 text-center shadow-sm border border-stone-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="bg-[#f5e6d3] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-8 h-8 text-[#2d1810]" />
                </div>
                <h3 className="text-xl font-bold text-[#2d1810] mb-2">{title}</h3>
                <p className="text-stone-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission, vision, promise */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-[#2d1810] mb-12 text-center">
            Our Mission & Values
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className="text-center p-6">
                <div className="w-20 h-20 bg-[#f5e6d3] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-10 h-10 text-[#c17817]" />
                </div>
                <h3 className="text-xl font-bold text-[#2d1810] mb-3">{title}</h3>
                <p className="text-stone-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-[#2d1810] mb-12 text-center">
            Meet the Team
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {team.map((m) => (
              <div key={m.name} className="bg-white rounded-2xl shadow-md border border-stone-200 p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-28 h-28 bg-[#f5e6d3] rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-4xl text-[#2d1810] font-bold">{m.initials}</span>
                </div>
                <h3 className="text-xl font-bold text-stone-800">{m.name}</h3>
                <p className="text-[#c17817] font-medium mb-2">{m.role}</p>
                <p className="text-stone-500 text-sm">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-16 bg-gradient-to-r from-[#2d1810] to-[#5c3a2e] text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-3">Ready to Try Our Atchup?</h2>
          <p className="text-xl text-stone-300 mb-8 max-w-2xl mx-auto">
            Experience the taste of home-cooked goodness today!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/menu" className="inline-flex items-center justify-center gap-2 bg-[#c17817] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#a06815] shadow-lg transition">
              View Our Menu <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/catering" className="border-2 border-white/80 text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition">
              Inquire for Catering
            </Link>
          </div>
        </div>
      </section>

      <ContactStrip />
    </div>
  );
}
