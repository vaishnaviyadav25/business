"use client";

import Link from "next/link";
import { Instagram, Mail, Phone } from "lucide-react";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="relative bg-[#132E27] text-white pt-16 pb-12 border-t border-[#1F453D] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Footer Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#1F453D]">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/Mylogo.png"
                alt="Vaishi Handmade"
                width={100}
                height={50}
                className="object-contain brightness-200"
              />
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold text-white tracking-tight">
                  Vaishi<span className="text-[#C59B4E]">.</span>
                </span>
              </div>
            </Link>

            <p className="text-gray-300 text-sm leading-relaxed max-w-sm">
              Handcrafted with love: Crochet flowers, macramé bags, embroidery, keychains &amp; more. Perfect gifts for every occasion.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://www.instagram.com/vaishi2059/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#1E453D] text-[#C59B4E] flex items-center justify-center hover:bg-[#C59B4E] hover:text-[#132E27] transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href="mailto:vaishnaviyadav25march@gmail.com"
                className="w-9 h-9 rounded-full bg-[#1E453D] text-[#C59B4E] flex items-center justify-center hover:bg-[#C59B4E] hover:text-[#132E27] transition-colors"
                aria-label="Email"
              >
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#C59B4E] text-xs uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/" className="hover:text-[#C59B4E] transition-colors">Home</Link></li>
              <li><Link href="/product" className="hover:text-[#C59B4E] transition-colors">Collections</Link></li>
              <li><Link href="/custom-order" className="hover:text-[#C59B4E] transition-colors">Custom Order Studio</Link></li>
              <li><a href="#about-section" className="hover:text-[#C59B4E] transition-colors">About Me</a></li>
              <li><Link href="/contact" className="hover:text-[#C59B4E] transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Collections */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#C59B4E] text-xs uppercase tracking-wider">Collections</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/product?category=crochet" className="hover:text-[#C59B4E] transition-colors">Crochet Flowers</Link></li>
              <li><Link href="/product?category=bags" className="hover:text-[#C59B4E] transition-colors">Macramé Bags</Link></li>
              <li><Link href="/product?category=clips" className="hover:text-[#C59B4E] transition-colors">Embroidery &amp; Clips</Link></li>
              <li><Link href="/product?category=keychains" className="hover:text-[#C59B4E] transition-colors">Keychains &amp; Charms</Link></li>
              <li><Link href="/product?category=hampers" className="hover:text-[#C59B4E] transition-colors">Gift Hampers</Link></li>
              <li><Link href="/product?category=rakhi" className="hover:text-[#C59B4E] transition-colors">Rakhi Collection</Link></li>
            </ul>
          </div>

          {/* Customer Care & Contact */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#C59B4E] text-xs uppercase tracking-wider">Customer Care</h4>
            <ul className="space-y-2 text-sm text-gray-300 mb-4">
              <li><Link href="/privacy-policy" className="hover:text-[#C59B4E] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-[#C59B4E] transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link href="/return-policy" className="hover:text-[#C59B4E] transition-colors">Return Policy</Link></li>
            </ul>

            <h4 className="font-bold text-[#C59B4E] text-xs uppercase tracking-wider pt-2">Contact Us</h4>
            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-[#C59B4E]" />
                <span>+91 77228 93524</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-[#C59B4E]" />
                <span>vaishnaviyadav25march@gmail.com</span>
              </div>
            </div>

            <div className="pt-3">
              <a
                href="https://wa.me/917722893524?text=Hi!%20I%20have%20an%20inquiry%20regarding%20handmade%20products"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C59B4E] text-[#132E27] font-bold text-xs hover:bg-[#b0873a] transition-colors shadow-sm"
              >
                💬 Chat on Whatsapp
              </a>
            </div>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} Vaishi Handmade. All Rights Reserved.</p>
          <p className="flex items-center gap-1">
            Made with <span className="text-[#C59B4E]">♥</span> for handmade lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
