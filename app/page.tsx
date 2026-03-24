import Link from "next/link";
import { Phone, Mail, MapPin, ShoppingBag, Users, Truck } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] bg-gradient-to-r from-orange-700 to-orange-600">
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="text-white max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Kuya Jun's <span className="text-amber-200">Atchup Sabaw</span>
            </h1>
            <p className="text-xl mb-8 text-orange-100">
              Hello mga ka-ATCHUP! 🍱 Affordable and delicious packed meals and food trays
            </p>
            <div className="flex gap-4">
              <Link href="/menu" className="bg-amber-400 text-orange-900 px-8 py-3 rounded-lg font-semibold hover:bg-amber-300 transition">
                Order Now
              </Link>
              <Link href="/catering" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition">
                Catering Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-orange-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-orange-800 mb-12">Why Choose Us?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-orange-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-10 h-10 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-orange-800 mb-2">Budget-friendly</h3>
              <p className="text-gray-600">Affordable meals without compromising quality</p>
            </div>
            <div className="text-center">
              <div className="bg-orange-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-10 h-10 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-orange-800 mb-2">Home-cooked Goodness</h3>
              <p className="text-gray-600">Taste the love in every serving</p>
            </div>
            <div className="text-center">
              <div className="bg-orange-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-10 h-10 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-orange-800 mb-2">Fast Delivery</h3>
              <p className="text-gray-600">On FoodPanda & GrabFood for hassle-free delivery</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="bg-orange-100 rounded-2xl p-8">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-center gap-3">
                <Phone className="w-6 h-6 text-orange-600" />
                <span className="text-gray-700">0938 585 9744</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-6 h-6 text-orange-600" />
                <span className="text-gray-700">febiemosura983@gmail.com</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-6 h-6 text-orange-600" />
                <span className="text-gray-700">Available on FoodPanda & GrabFood</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}