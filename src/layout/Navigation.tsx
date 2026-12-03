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
  const [cartCount, setCartCount] = useState(0);
  const pathname = usePathname();

  const [collectionsList, setCollectionsList] = useState([
    { name: "All Collections", slug: "all" },
  ]);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data: { category?: string }[]) => {
        if (Array.isArray(data)) {
          const uniqueCats = Array.from(
            new Set(data.map((p) => p.category).filter((c): c is string => Boolean(c)))
          );
          setCollectionsList([
            { name: "All Collections", slug: "all" },
            ...uniqueCats.map((cat) => ({ name: cat, slug: cat })),
          ]);
        }
      })
      .catch((err) => console.error('Failed to load collection categories:', err));
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!auth) return;
    try {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        setCurrentUser(user);
      });
      return () => unsubscribe();
    } catch {
      // Safe fallback if Firebase is unconfigured
    }
  }, []);

  // Sync cart count from localStorage
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('cart') || '[]');
        if (Array.isArray(stored)) {
          const total = stored.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0);
          setCartCount(total);
        }
      } catch {
        setCartCount(0);
      }
    };
    updateCartCount();
    window.addEventListener('storage', updateCartCount);
    window.addEventListener('cartUpdated', updateCartCount);
    return () => {
      window.removeEventListener('storage', updateCartCount);
      window.removeEventListener('cartUpdated', updateCartCount);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* 🎁 Top Announcement Bar */}
      <div className="bg-[#16342E] text-white py-1 sm:py-1.5 px-3 sm:px-4 text-[11px] sm:text-xs md:text-sm font-medium tracking-wide flex items-center justify-between text-center overflow-hidden border-b border-[#224A42]">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-center gap-2 md:gap-6">
          <span className="flex items-center gap-1 text-gray-200">
            🚚 Free India Shipping
          </span>
          <span className="text-white/40">•</span>
          <span className="flex items-center gap-1 text-gray-200">
            🛡️ Secure Payments
          </span>
        </div>
      </div>

      {/* 🌸 Main Navigation Bar */}
      <nav
        className={`transition-all duration-300 border-b border-[#E8DFC8] ${
          isScrolled
            ? 'bg-[#FAF5ED]/95 backdrop-blur-md shadow-sm py-2 sm:py-2.5'
            : 'bg-[#FAF5ED] py-2 sm:py-3 md:py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8 flex items-center justify-between gap-2">
          
          {/* 🛍 Logo */}
          <Link
            href="/"
            className="flex items-center gap-1.5 sm:gap-2 group flex-shrink min-w-0"
            aria-label="Vaishi Crochets logo"
          >
            <Image
              src="/logo.png"
              alt="Vaishi Crochets logo"
              width={56}
              height={56}
              priority
              unoptimized
              className="h-9 w-9 sm:h-[44px] sm:w-[44px] md:h-[54px] md:w-[54px] object-contain flex-shrink-0 transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col truncate">
              <span className="font-serif text-base sm:text-xl md:text-2xl font-bold text-[#132E27] tracking-tight leading-none truncate">
                Vaishi Crochets<span className="text-[#C59B4E]">.</span>
              </span>
            </div>
          </Link>

          {/* 🔗 Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#132E27]">
            <Link
              href="/"
              className={`transition-colors hover:text-[#C59B4E] ${
                pathname === '/' ? 'text-[#C59B4E] font-bold' : ''
              }`}
            >
              Home
            </Link>

            {/* Collections Dropdown */}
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
              href="/#about-section"
              className="transition-colors hover:text-[#C59B4E]"
            >
              About Me
            </Link>

            <Link
              href="/contact"
              className={`transition-colors hover:text-[#C59B4E] ${
                pathname === '/contact' ? 'text-[#C59B4E] font-bold' : ''
              }`}
            >
              Contact
            </Link>

            {/* Admin Orders Link */}
            {isAdminUser(currentUser) ? (
              <Link
                href="/admin/orders"
                className="text-emerald-700 hover:text-emerald-800 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1 text-xs"
              >
                👑 Admin Orders
              </Link>
            ) : (
              currentUser && (
                <Link
                  href="/my-orders"
                  className="text-[#C59B4E] hover:text-[#b0873a] font-semibold text-xs"
                >
                  My Orders
                </Link>
              )
            )}
          </div>

          {/* 🔍 Search & Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-4 text-[#132E27] flex-shrink-0">
            {/* Search Button */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-1.5 sm:p-2 rounded-full hover:bg-[#F2E8D8] transition-colors"
              aria-label="Search"
            >
              <Search size={18} className="sm:w-5 sm:h-5" />
            </button>

            {/* User Profile / Login (desktop/tablet) */}
            <Link
              href={currentUser ? (isAdminUser(currentUser) ? "/admin/orders" : "/my-orders") : "/login"}
              className="p-1.5 sm:p-2 rounded-full hover:bg-[#F2E8D8] transition-colors hidden sm:flex"
              aria-label="Account"
            >
              <UserIcon size={18} className="sm:w-5 sm:h-5" />
            </Link>

            {/* Shopping Cart Icon (Hidden for Admin) */}
            {!isAdminUser(currentUser) && (
              <Link
                href="/cart"
                className="relative p-1.5 sm:p-2 rounded-full hover:bg-[#F2E8D8] transition-colors"
                aria-label="Cart"
              >
                <ShoppingBag size={18} className="sm:w-5 sm:h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-[#C59B4E] text-[#132E27] text-[10px] font-extrabold rounded-full flex items-center justify-center shadow">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* WhatsApp Header Button (desktop/tablet) */}
            <a
              href="https://wa.me/917722893524?text=Hi%20Vaishi%2C%20I%20want%20to%20place%20an%20order"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-100 hover:bg-rose-200 text-[#D83A56] border border-rose-200 text-xs font-semibold shadow-xs transition-all duration-200 hover:scale-[1.02]"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              <span>Order on WhatsApp</span>
            </a>

            {/* 🍔 Mobile Menu Button (Distinct & Always Visible) */}
            <button
              className="md:hidden p-1.5 sm:p-2 rounded-xl bg-[#F2E8D8] hover:bg-[#E8DFC8] text-[#132E27] transition-all border border-[#E0D4BB] flex items-center justify-center active:scale-95 shadow-xs"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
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
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const query = (form.elements.namedItem('search') as HTMLInputElement)?.value;
                  if (query) {
                    window.location.href = `/product?search=${encodeURIComponent(query)}`;
                  }
                }}
                className="max-w-xl mx-auto flex items-center gap-2"
              >
                <input
                  name="search"
                  type="text"
                  placeholder="Search handmade gifts, crochet flowers, keychains..."
                  className="w-full px-4 py-2 text-xs sm:text-sm rounded-full border border-[#E0D4BB] focus:outline-none focus:border-[#C59B4E] bg-white text-[#132E27]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-[#132E27] bg-[#C59B4E] rounded-full hover:bg-[#b0873a] flex-shrink-0"
                >
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 📱 Mobile Menu Dropdown Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#FAF5ED] border-t border-[#E8DFC8] px-5 py-4 flex flex-col gap-2.5 text-[#132E27] font-medium shadow-xl max-h-[calc(100vh-120px)] overflow-y-auto"
            >
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className={`py-1.5 hover:text-[#C59B4E] font-semibold ${pathname === '/' ? 'text-[#C59B4E]' : ''}`}
              >
                🏠 Home
              </Link>

              {/* Mobile Collections Sub-Menu */}
              <div className="py-1">
                <Link
                  href="/product"
                  onClick={() => setMenuOpen(false)}
                  className="text-[#C59B4E] font-bold block mb-2 text-xs uppercase tracking-wider hover:underline"
                >
                  🌸 Collections
                </Link>
                <div className="pl-3 border-l-2 border-[#C59B4E]/40 flex flex-col gap-2 text-xs font-semibold">
                  {collectionsList.map((item, idx) => (
                    <Link
                      key={idx}
                      href={item.slug === "all" ? "/product" : `/product?category=${encodeURIComponent(item.slug)}`}
                      onClick={() => setMenuOpen(false)}
                      className="hover:text-[#C59B4E] py-0.5"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>

              <a
                href="/#about-section"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 hover:text-[#C59B4E] font-semibold"
              >
                🤍 About Me
              </a>

              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className={`py-1.5 hover:text-[#C59B4E] font-semibold ${pathname === '/contact' ? 'text-[#C59B4E]' : ''}`}
              >
                ✉️ Contact
              </Link>

              {/* Account / Orders */}
              {isAdminUser(currentUser) ? (
                <Link
                  href="/admin/orders"
                  onClick={() => setMenuOpen(false)}
                  className="py-1.5 text-emerald-700 font-bold"
                >
                  👑 Admin Orders
                </Link>
              ) : (
                currentUser ? (
                  <Link
                    href="/my-orders"
                    onClick={() => setMenuOpen(false)}
                    className="py-1.5 text-[#C59B4E] font-semibold"
                  >
                    📦 My Orders
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="py-1.5 text-[#C59B4E] font-semibold"
                  >
                    👤 Login / Account
                  </Link>
                )
              )}

              {/* Mobile Drawer WhatsApp Order button */}
              <a
                href="https://wa.me/917722893524?text=Hi%20Vaishi%2C%20I%20want%20to%20place%20an%20order"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-rose-100 hover:bg-rose-200 text-[#D83A56] border border-rose-200 text-xs font-semibold shadow-xs transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                <span>Order on WhatsApp</span>
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};
