'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Search, User as UserIcon, Menu, X, ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { auth } from '@/context/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { isAdminUser } from '@/utils/admin';

export const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collectionsDropdown, setCollectionsDropdown] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();

  const collectionsList = [
    { name: "All Collections", slug: "all" },
    { name: "Macramé Collection", slug: "Macramé" },
    { name: "Beaded Art", slug: "Beaded Art" },
    { name: "Keychains & Charms", slug: "Keychains" },
    { name: "Bags & Pouches", slug: "Bags & Pouches" },
    { name: "Wall Hangings", slug: "Wall Hangings" },
    { name: "Jewelry", slug: "Jewelry" },
    { name: "Hair Clips", slug: "Hair Clips" },
  ];

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* 🎁 Top Announcement Bar */}
      <div className="bg-[#16342E] text-white py-1.5 px-4 text-xs md:text-sm font-medium tracking-wide flex items-center justify-between text-center overflow-hidden border-b border-[#224A42]">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-center gap-2 md:gap-6">
          <span className="flex items-center gap-1">
            🎁 Get a FREE Surprise Gift on your first order! Use Code: <span className="bg-[#C59B4E] text-[#132E27] px-1.5 py-0.5 rounded font-bold ml-1">FIRSTGIFT10</span>
          </span>
          <span className="hidden md:inline text-white/40">•</span>
          <span className="hidden md:flex items-center gap-1 text-gray-200">
            🚚 Free India Shipping
          </span>
          <span className="hidden md:inline text-white/40">•</span>
          <span className="hidden md:flex items-center gap-1 text-gray-200">
            🛡️ Secure Payments
          </span>
        </div>
      </div>

      {/* 🌸 Main Navigation Bar */}
      <nav
        className={`transition-all duration-300 border-b border-[#E8DFC8] ${
          isScrolled
            ? 'bg-[#FAF5ED]/95 backdrop-blur-md shadow-sm py-2.5'
            : 'bg-[#FAF5ED] py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
          
          {/* 🛍 Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <Image
              src="/Mylogo.png"
              alt="Vaishi Handmade"
              width={90}
              height={45}
              style={{ height: "auto" }}
              className="object-contain transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-bold text-[#132E27] tracking-tight leading-none">
                Vaishi<span className="text-[#C59B4E]">.</span>
              </span>
              <span className="text-[10px] text-[#C59B4E] uppercase tracking-widest font-semibold mt-0.5">
                Handcrafted
              </span>
            </div>
          </Link>

          {/* 🔗 Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-[#132E27]">
            <Link
              href="/"
              className={`transition-colors hover:text-[#C59B4E] ${
                pathname === '/' ? 'text-[#C59B4E] font-bold' : ''
              }`}
            >
              Home
            </Link>

            {/* Collections Dropdown (Primary Products Access) */}
            <div
              className="relative"
              onMouseEnter={() => setCollectionsDropdown(true)}
              onMouseLeave={() => setCollectionsDropdown(false)}
            >
              <Link
                href="/product"
                className={`flex items-center gap-1 transition-colors hover:text-[#C59B4E] py-1 ${
                  pathname?.startsWith('/product') ? 'text-[#C59B4E] font-bold' : ''
                }`}
                onClick={() => setCollectionsDropdown(false)}
              >
                Collections <ChevronDown size={14} className={`opacity-70 transition-transform ${collectionsDropdown ? 'rotate-180' : ''}`} />
              </Link>

              <AnimatePresence>
                {collectionsDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 w-56 bg-[#FAF5ED] border border-[#E8DFC8] shadow-xl rounded-2xl py-2 z-50 overflow-hidden"
                  >
                    {collectionsList.map((item, idx) => (
                      <Link
                        key={idx}
                        href={item.slug === "all" ? "/product" : `/product?category=${encodeURIComponent(item.slug)}`}
                        onClick={() => setCollectionsDropdown(false)}
                        className="block px-4 py-2 text-xs font-semibold text-[#132E27] hover:bg-[#F2E8D8] hover:text-[#C59B4E] transition-colors border-b border-[#F4ECE0] last:border-none"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/custom-order"
              className={`transition-colors hover:text-[#C59B4E] ${
                pathname === '/custom-order' ? 'text-[#C59B4E] font-bold' : ''
              }`}
            >
              Custom Order
            </Link>

            <a
              href="#about-section"
              className="transition-colors hover:text-[#C59B4E]"
            >
              About Me
            </a>

            <Link
              href="/contact"
              className={`transition-colors hover:text-[#C59B4E] ${
                pathname === '/contact' ? 'text-[#C59B4E] font-bold' : ''
              }`}
            >
              Contact
            </Link>

            {/* Admin Orders Link */}
            {/* Admin Dashboard Links */}
            {isAdminUser(currentUser) ? (
              <Link
                href="/admin/orders"
                className="text-emerald-700 hover:text-emerald-800 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1"
              >
                👑 Admin Orders
              </Link>
            ) : (
              /* My Orders Link for Regular Customers */
              currentUser && (
                <Link
                  href="/my-orders"
                  className="text-[#C59B4E] hover:text-[#b0873a] font-semibold"
                >
                  My Orders
                </Link>
              )
            )}
          </div>

          {/* 🔍 Search & User Actions */}
          <div className="flex items-center gap-4 text-[#132E27]">
            {/* Search Button */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 rounded-full hover:bg-[#F2E8D8] transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            {/* User Profile / Login */}
            <Link
              href={currentUser ? (isAdminUser(currentUser) ? "/admin/orders" : "/my-orders") : "/login"}
              className="p-2 rounded-full hover:bg-[#F2E8D8] transition-colors hidden sm:flex"
              aria-label="Account"
            >
              <UserIcon size={20} />
            </Link>

            {/* Shopping Cart Icon (Hidden for Admin) */}
            {!isAdminUser(currentUser) && (
              <Link
                href="/cart"
                className="relative p-2 rounded-full hover:bg-[#F2E8D8] transition-colors"
                aria-label="Cart"
              >
                <ShoppingBag size={20} />
                <span className="absolute top-0 right-0 w-4 h-4 bg-[#C59B4E] text-[#132E27] text-[10px] font-extrabold rounded-full flex items-center justify-center shadow">
                  0
                </span>
              </Link>
            )}

            {/* 🍔 Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-full hover:bg-[#F2E8D8] transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Search Bar Overlay */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-[#E8DFC8] bg-[#F4ECDC] px-4 py-3"
            >
              <div className="max-w-xl mx-auto flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Search handmade gifts, crochet flowers, keychains..."
                  className="w-full px-4 py-2 text-sm rounded-full border border-[#E0D4BB] focus:outline-none focus:border-[#C59B4E] bg-white text-[#132E27]"
                  autoFocus
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#132E27] bg-[#C59B4E] rounded-full hover:bg-[#b0873a]"
                >
                  Search
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 📱 Mobile Menu Dropdown */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#FAF5ED] border-t border-[#E8DFC8] px-6 py-5 flex flex-col gap-3 text-[#132E27] font-medium shadow-lg"
            >
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="py-1 hover:text-[#C59B4E]"
              >
                Home
              </Link>

              {/* Mobile Collections Sub-Menu */}
              <div className="py-1">
                <Link
                  href="/product"
                  onClick={() => setMenuOpen(false)}
                  className="text-[#C59B4E] font-bold block mb-2 text-sm hover:underline"
                >
                  Collections ▾
                </Link>
                <div className="pl-3 border-l-2 border-[#C59B4E]/40 flex flex-col gap-2 text-xs font-semibold">
                  {collectionsList.map((item, idx) => (
                    <Link
                      key={idx}
                      href={item.slug === "all" ? "/product" : `/product?category=${encodeURIComponent(item.slug)}`}
                      onClick={() => setMenuOpen(false)}
                      className="hover:text-[#C59B4E]"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href="/custom-order"
                onClick={() => setMenuOpen(false)}
                className="py-1 hover:text-[#C59B4E]"
              >
                Custom Order
              </Link>
              <a
                href="#about-section"
                onClick={() => setMenuOpen(false)}
                className="py-1 hover:text-[#C59B4E]"
              >
                About Me
              </a>
              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="py-1 hover:text-[#C59B4E]"
              >
                Contact
              </Link>
              {isAdminUser(currentUser) ? (
                <Link
                  href="/admin/orders"
                  onClick={() => setMenuOpen(false)}
                  className="py-1 text-emerald-700 font-bold"
                >
                  👑 Admin Orders
                </Link>
              ) : (
                currentUser ? (
                  <Link
                    href="/my-orders"
                    onClick={() => setMenuOpen(false)}
                    className="py-1 text-[#C59B4E] font-semibold"
                  >
                    My Orders
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="py-1 text-[#C59B4E] font-semibold"
                  >
                    Login / Account
                  </Link>
                )
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};
