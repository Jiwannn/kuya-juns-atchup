import Link from "next/link";
import { Facebook, Instagram, Twitter } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-orange-800 text-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">Kuya Jun's Atchup</h3>
            <p className="text-sm text-orange-200">
              Serving delicious and affordable Atchup Sabaw meals since 2010.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/menu" className="text-orange-200 hover:text-white">Menu</Link></li>
              <li><Link href="/catering" className="text-orange-200 hover:text-white">Catering</Link></li>
              <li><Link href="/contact" className="text-orange-200 hover:text-white">Contact</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Contact Info</h4>
            <ul className="space-y-2 text-sm text-orange-200">
              <li>0938 585 9744</li>
              <li>febiemosura983@gmail.com</li>
              <li>Available on FoodPanda & GrabFood</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Follow Us</h4>
            <div className="flex gap-4">
              <a href="#" className="text-orange-200 hover:text-white">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-orange-200 hover:text-white">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-orange-200 hover:text-white">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-orange-700 mt-8 pt-4 text-center text-sm text-orange-200">
          <p>&copy; {new Date().getFullYear()} Kuya Jun's Atchup Sabaw Eatery. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}