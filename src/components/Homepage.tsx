"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import axios from "axios";
import { Heart, ShieldCheck, RotateCcw, PackageCheck, Truck, Award } from "lucide-react";
import ReviewModal from "./ReviewModal";
import { auth } from "@/context/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { isAdminUser } from "@/utils/admin";

export default function HomePage() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      setIsAdmin(isAdminUser(user));
    });
    return () => unsub();
  }, []);
  const [reviews, setReviews] = useState<Array<{ text: string; name: string; rating: number; date: string; avatar?: string }>>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);

  const defaultHeroBouquets = [
    {
      name: "Pastel Harmony Bouquet",
      image: "/cat_bouquets.jpg",
      tag: "Bestseller 🌸",
      price: "₹699"
    },
    {
      name: "Luxury Crimson Red Roses",
      image: "/rose.jpeg",
      tag: "Luxury Edition 🌹",
      price: "₹899"
    },
    {
      name: "Golden Sunflower Bouquet",
      image: "/hero_crochet_flowers.jpg",
      tag: "Sunshine Gift 🌻",
      price: "₹649"
    },
    {
      name: "Deluxe Wildflower Celebration",
      image: "/custom_white_lily.jpg",
      tag: "Artisan Pick 💐",
      price: "₹749"
    },
  ];

  const [heroBouquets, setHeroBouquets] = useState(defaultHeroBouquets);

  useEffect(() => {
    fetch('/api/promotional')
      .then((res) => res.json())
      .then((data: Array<{ title?: string; image?: string; badge?: string; subtitle?: string }>) => {
        if (Array.isArray(data) && data.length > 0) {
          setHeroBouquets(
            data.map((p) => ({
              name: p.title || "Featured Creation",
              image: p.image || "/cat_bouquets.jpg",
              tag: p.badge || "Featured ✨",
              price: p.subtitle || "",
            }))
          );
          setActiveHeroIdx(0);
        }
      })
      .catch((err) => console.error('Failed to fetch promotional products:', err));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveHeroIdx(prev => (prev + 1) % heroBouquets.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroBouquets.length]);

  const toggleWishlist = (id: number) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await axios.get<{ reviews: Array<{ text: string; name: string; rating: number; date: string; avatar?: string }> }>('/api/reviews');
        const data = response.data as any;
        if (data?.reviews?.length > 0) {
          setReviews(data.reviews);
        } else {
          throw new Error('No reviews');
        }
      } catch (error) {
        setReviews([
          {
            text: "The bouquet was even more beautiful in person! Perfect gift for my sister. Highly recommend! 💕",
            name: "Priya S.",
            rating: 5,
            date: "2 days ago",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
          },
          {
            text: "Loved the quality and packaging. Everything was so thoughtfully handmade.",
            name: "Ananya R.",
            rating: 5,
            date: "1 week ago",
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
          },
          {
            text: "Custom order was exactly how I imagined. Thank you so much! ✨",
            name: "Neha M.",
            rating: 5,
            date: "2 weeks ago",
            avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80"
          },
        ]);
      }
    };
    fetchReviews();
  }, []);

  const handleSubmitReview = async (rating: number, comment: string) => {
    try {
      await axios.post('/api/review', { rating, comment, type: 'general' });
      const response = await axios.get('/api/reviews');
      const data = response.data as any;
      setReviews(data.reviews);
    } catch (error) {
      console.error('Error submitting review:', error);
      throw error;
    }
  };

  // Categories list (dynamic from added products, with fallback)
  const defaultCategories = [
    { title: "Bouquets", image: "/cat_bouquets.jpg", link: "/product?category=bouquets" },
    { title: "Crochet Curtains", image: "/cat_curtains.jpg", link: "/product?category=curtains" },
    { title: "Keychains", image: "/cat_keychains.jpg", link: "/product?category=keychains" },
    { title: "Bags", image: "/cat_bags.jpg", link: "/product?category=bags" },
  ];

  const [categories, setCategories] = useState(defaultCategories);
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);
  const [categoryCovers, setCategoryCovers] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch('/api/home-settings')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.hiddenCategories)) setHiddenCategories(data.hiddenCategories);
        if (data.categoryCovers && typeof data.categoryCovers === "object") setCategoryCovers(data.categoryCovers);
      })
      .catch((err) => console.error('Failed to load home settings:', err));
  }, []);

  const changeCategoryCover = (title: string, currentImg: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = window.prompt(`Enter cover image URL for "${title}" (e.g. /rose.jpeg or https://...):`, currentImg);
    if (!url || !url.trim()) return;
    setCategoryCovers((prev) => {
      const next = { ...prev, [title]: url.trim() };
      fetch('/api/home-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryCovers: next }),
      }).catch((err) => console.error('Failed to save category cover:', err));
      return next;
    });
  };

  const hideCategory = (title: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHiddenCategories((prev) => {
      const next = [...prev, title];
      fetch('/api/home-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hiddenCategories: next }),
      }).catch((err) => console.error('Failed to save hidden categories:', err));
      return next;
    });
  };

  const resetHiddenCategories = () => {
    setHiddenCategories([]);
    fetch('/api/home-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hiddenCategories: [] }),
    }).catch((err) => console.error('Failed to reset hidden categories:', err));
  };

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data: Array<{ category?: string; images?: string[] }>) => {
        if (Array.isArray(data) && data.length > 0) {
          const catMap = new Map<string, string>();
          for (const p of data) {
            if (p.category && !catMap.has(p.category)) {
              catMap.set(p.category, p.images?.[0] || "/cat_bouquets.jpg");
            }
          }
          if (catMap.size > 0) {
            setCategories(
              Array.from(catMap.entries()).map(([title, image]) => ({
                title,
                image,
                link: `/product?category=${encodeURIComponent(title)}`,
              }))
            );
          }
        }
      })
      .catch((err) => console.error('Failed to fetch categories:', err));
  }, []);

  // Why choose handmade
  const whyHandmadeFeatures = [
    {
      icon: "💖",
      title: "Made with Love",
      description: "Each piece is crafted with care and passion",
    },
    {
      icon: "🌸",
      title: "Unique Designs",
      description: "Thoughtful designs you won't find anywhere else",
    },
    {
      icon: "🌱",
      title: "Eco-Friendly",
      description: "Sustainable materials for a better tomorrow",
    },
    {
      icon: "🎁",
      title: "Perfect for Gifting",
      description: "Ideal for every occasion and celebration",
    },
    {
      icon: "🎀",
      title: "Support Small Business",
      description: "Your support helps a small business grow",
    },
  ];

  // Service Perks
  const servicePerks = [
    { icon: <ShieldCheck className="w-6 h-6 text-[#C59B4E]" />, title: "Secure Payments" },
    { icon: <RotateCcw className="w-6 h-6 text-[#C59B4E]" />, title: "Easy Returns" },
    { icon: <PackageCheck className="w-6 h-6 text-[#C59B4E]" />, title: "7-Days Replacement" },
    { icon: <Award className="w-6 h-6 text-[#C59B4E]" />, title: "Premium Packaging" },
    { icon: <Truck className="w-6 h-6 text-[#C59B4E]" />, title: "On-Time Delivery" },
  ];

  // Instagram gallery
  const instagramGallery = [
    { image: "/rose.jpeg", title: "Red Rose Bouquet" },
    { image: "/Bag.jpeg", title: "Macrame Bag" },
    { image: "/hero_crochet_flowers.jpg", title: "Sunflower Bouquet" },
    { image: "/beadskeychain.jpeg", title: "Beaded Charms" },
    { image: "/cat_bouquets.jpg", title: "Pastel Bouquet" },
    { image: "/potli.jpeg", title: "Gift Potli" },
  ];

  return (
    <div className="bg-[#FAF5ED] text-[#132E27] font-sans">
      
      {/* 🌸 HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF5ED] via-[#F6EFE3] to-[#FAF5ED] pt-4 pb-8 sm:pt-6 sm:pb-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
          
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-start space-y-3 sm:space-y-6 text-left"
          >
            {/* Tag Badge */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2E8D8] border border-[#E0D4BB] text-[#B88E3D] text-[11px] sm:text-xs md:text-sm font-bold tracking-wide shadow-xs">
              <span>💖</span> MADE WITH LOVE, JUST FOR YOU <span className="text-[10px] sm:text-xs">♡</span>
            </span>

            {/* Hero Heading */}
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#132E27] leading-tight">
              Handcrafted <br className="hidden sm:inline" />
              Gifts Made <br className="hidden sm:inline" />
              with{" "}
              <span className="relative text-[#B88E3D] inline-block font-serif italic">
                Love
                <svg className="absolute -bottom-1 left-0 w-full h-2.5 sm:h-3 text-[#C59B4E]/40" viewBox="0 0 100 20" preserveAspectRatio="none">
                  <path d="M0 15 Q 50 0, 100 15" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
              </span>{" "}
              <span className="text-[#B88E3D] text-2xl sm:text-4xl md:text-5xl inline-block ml-1">♡</span>
            </h1>

            {/* Subtitle Description */}
            <p className="text-gray-700 text-xs sm:text-base md:text-lg max-w-lg leading-relaxed font-normal">
              Crochet flowers, macramé bags, embroidery, keychains &amp; personalized hampers — handmade to make every moment memorable.
            </p>

            {/* Call to Action Buttons: Clean Responsive Layout */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-4 pt-1 w-full sm:w-auto">
              <Link
                href="/product"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-7 sm:py-3.5 rounded-full bg-[#16342E] text-white font-semibold text-xs sm:text-base hover:bg-[#102722] shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95"
              >
                Shop Collection
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] sm:text-xs">
                  →
                </span>
              </Link>

              {/* 🌸 Order on WhatsApp Button in Soft Pink */}
              <a
                href="https://wa.me/917722893524?text=Hi%20Vaishi%2C%20I%20want%20to%20place%20an%20order"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:px-6 sm:py-3.5 rounded-full bg-rose-100 hover:bg-rose-200 text-[#D83A56] border border-rose-200 font-semibold text-xs sm:text-base shadow-xs transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95"
              >
                <svg className="w-4 h-4 fill-current flex-shrink-0" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                WhatsApp
              </a>
            </div>

            {/* Trust Highlights Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 sm:pt-4 w-full border-t border-[#E8DFC8]/70">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2E8D8]/80 text-[#132E27] text-[11px] font-medium flex-shrink-0">
                💖 100% Handmade
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2E8D8]/80 text-[#132E27] text-[11px] font-medium flex-shrink-0">
                💎 Premium Quality
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2E8D8]/80 text-[#132E27] text-[11px] font-medium flex-shrink-0">
                🎁 Customized Gifts
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2E8D8]/80 text-[#132E27] text-[11px] font-medium flex-shrink-0">
                🚚 Pan India Shipping
              </span>
            </div>
          </motion.div>

          {/* Right Column Image Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative flex flex-col items-center justify-center pt-2 lg:pt-0 w-full max-w-sm sm:max-w-md lg:max-w-lg mx-auto"
          >
            {/* Main Showcase Frame */}
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-2 sm:border-4 border-white bg-white w-full aspect-[4/5] sm:aspect-[3/4] lg:aspect-[4/5]">
              {/* Soft Ambient Blurred Glow Background matching active image */}
              <div className="absolute inset-0 overflow-hidden">
                <Image
                  src={heroBouquets[activeHeroIdx].image}
                  alt=""
                  fill
                  className="object-cover blur-2xl scale-125 opacity-35 brightness-105 transition-all duration-700"
                  aria-hidden="true"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-white/30" />
              </div>

              {/* Tag Badge Top Right */}
              <div className="absolute top-3.5 right-3.5 z-10 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-[#E8DFC8] shadow-sm text-[11px] sm:text-xs font-bold text-[#132E27]">
                {heroBouquets[activeHeroIdx].tag}
              </div>

              {/* Full Uncropped Foreground Bouquet */}
              <div className="relative w-full h-full p-3 sm:p-5 flex items-center justify-center z-[2]">
                <Image
                  key={heroBouquets[activeHeroIdx].image}
                  src={heroBouquets[activeHeroIdx].image}
                  alt={heroBouquets[activeHeroIdx].name}
                  fill
                  sizes="(max-width: 768px) 100vw, 550px"
                  className="object-contain drop-shadow-xl hover:scale-105 transition-transform duration-700"
                  priority
                />
              </div>

              {/* Floating Bottom Card */}
              <div className="absolute bottom-3 left-3 right-3 z-10 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-md border border-[#E8DFC8] shadow-lg flex items-center justify-between">
                <div>
                  <h4 className="font-serif font-bold text-[#132E27] text-xs sm:text-sm line-clamp-1">
                    {heroBouquets[activeHeroIdx].name}
                  </h4>
                  <div className="flex items-center gap-1 text-[10px] sm:text-xs text-amber-500">
                    <span>★★★★★</span>
                    <span className="font-semibold text-gray-700">5.0 (48+ reviews)</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-[#132E27] text-xs sm:text-base">
                    {heroBouquets[activeHeroIdx].price}
                  </span>
                  <Link
                    href="/product?category=crochet"
                    className="block text-[10px] text-[#B88E3D] font-bold hover:underline"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </div>

            {/* Bouquet Thumbnail Switcher Dots/Pills */}
            <div className="flex items-center justify-center gap-2 mt-3 pt-1">
              {heroBouquets.map((b, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveHeroIdx(idx)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all duration-300 border ${
                    activeHeroIdx === idx
                      ? "bg-[#16342E] text-white border-[#16342E] shadow-sm scale-105"
                      : "bg-white/80 text-gray-700 border-gray-200 hover:bg-white"
                  }`}
                  aria-label={`View ${b.name}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C59B4E]" />
                  <span className="hidden sm:inline">{b.name.split(" ")[0]}</span>
                  <span className="sm:hidden">{idx + 1}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>


      {/* 🌼 SHOP BY CATEGORY SECTION */}
      <section className="py-10 sm:py-16 md:py-20 px-4 md:px-8 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-6 sm:mb-12"
        >
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#132E27] mb-1 sm:mb-2">
            Shop by Category
          </h2>
          <p className="text-gray-600 text-xs sm:text-sm md:text-base">
            Explore our most-loved handmade collections
          </p>
        </motion.div>

        {/* Categories Circle Grid - 2 cols on mobile, 4 cols on tablet and desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 md:gap-8 max-w-4xl mx-auto">
          {categories
            .filter((category) => !hiddenCategories.includes(category.title))
            .map((category, idx) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
              className="relative"
            >
              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={(e) => changeCategoryCover(category.title, categoryCovers[category.title] || category.image, e)}
                    title={`Change cover photo for ${category.title}`}
                    aria-label={`Change cover photo for ${category.title}`}
                    className="absolute top-0 left-2 sm:left-3 z-20 w-6 h-6 rounded-full bg-white/90 hover:bg-[#132E27] text-gray-600 hover:text-white border border-[#E0D4BB] shadow-xs flex items-center justify-center text-[10px] transition-colors"
                  >
                    📷
                  </button>
                  <button
                    type="button"
                    onClick={(e) => hideCategory(category.title, e)}
                    title={`Remove ${category.title} from homepage`}
                    aria-label={`Remove ${category.title}`}
                    className="absolute top-0 right-2 sm:right-3 z-20 w-6 h-6 rounded-full bg-white/90 hover:bg-rose-500 text-gray-500 hover:text-white border border-[#E0D4BB] shadow-xs flex items-center justify-center text-xs font-bold transition-colors"
                  >
                    ✕
                  </button>
                </>
              )}
              <Link href={category.link} className="group flex flex-col items-center">
                <div className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full bg-[#F2E8D8] p-1.5 sm:p-2 border border-[#E0D4BB] shadow-xs group-hover:shadow-md group-hover:border-[#C59B4E] transition-all duration-300 mb-2 sm:mb-3 flex items-center justify-center">
                  <div className="relative w-full h-full rounded-full overflow-hidden">
                    <Image
                      src={categoryCovers[category.title] || category.image}
                      alt={category.title}
                      fill
                      sizes="(max-width: 640px) 96px, 144px"
                      className="object-cover rounded-full group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
                <span className="font-semibold text-[11px] sm:text-xs md:text-sm text-[#132E27] group-hover:text-[#C59B4E] transition-colors text-center px-0.5 line-clamp-2">
                  {category.title}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        {isAdmin && hiddenCategories.length > 0 && (
          <div className="mt-4">
            <button
              type="button"
              onClick={resetHiddenCategories}
              className="text-xs font-semibold text-[#C59B4E] hover:underline"
            >
              Show {hiddenCategories.length} hidden {hiddenCategories.length === 1 ? "category" : "categories"}
            </button>
          </div>
        )}

        {/* View All Collections Button */}
        <div className="mt-6 sm:mt-12">
          <Link
            href="/product"
            className="inline-flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full border border-[#C59B4E] text-[#132E27] text-xs sm:text-sm font-bold hover:bg-[#F2E8D8] transition-colors"
          >
            View All Collections
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#C59B4E] text-[#132E27] flex items-center justify-center text-[10px] sm:text-xs">
              →
            </span>
          </Link>
        </div>
      </section>


      {/* 💖 WHY CHOOSE HANDMADE SECTION */}
      <section className="py-16 md:py-20 px-4 md:px-8 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#132E27] mb-1">
            Why Choose Handmade?
          </h2>
          <div className="text-[#C59B4E] text-sm">💕</div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {whyHandmadeFeatures.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-[#FAF5ED] border border-[#E8DFC8] shadow-sm hover:shadow-md transition-shadow text-center flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#F2E8D8] flex items-center justify-center text-xl mb-4">
                {feat.icon}
              </div>
              <h3 className="font-bold text-[#132E27] text-sm mb-1.5">
                {feat.title}
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {feat.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>


      {/* 🌸 ABOUT ME SECTION ("Hi, I'm Vaishnavi") */}
      <section id="about-section" className="py-16 md:py-24 bg-[#F5EFE4] border-t border-[#E8DFC8]">
        <div className="max-w-6xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative flex justify-center"
          >
            <div className="relative rounded-3xl overflow-hidden border-4 border-white shadow-xl max-w-md w-full">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/artisan_vaishnavi.jpg"
                  alt="Vaishnavi - Artisan & Creator"
                  fill
                  sizes="(max-width: 768px) 100vw, 500px"
                  className="object-cover"
                />
              </div>

              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-[#E8DFC8] flex items-center gap-3">
                <div className="flex -space-x-2">
                  <div className="w-7 h-7 rounded-full border-2 border-white bg-[#C59B4E] overflow-hidden text-[9px] flex items-center justify-center text-white font-bold">🌸</div>
                  <div className="w-7 h-7 rounded-full border-2 border-white bg-amber-400 overflow-hidden text-[9px] flex items-center justify-center text-white font-bold">✨</div>
                  <div className="w-7 h-7 rounded-full border-2 border-white bg-emerald-600 overflow-hidden text-[9px] flex items-center justify-center text-white font-bold">💖</div>
                </div>
                <div className="text-left">
                  <div className="font-bold text-[#132E27] text-xs">100+</div>
                  <div className="text-[10px] text-gray-600 font-semibold">Happy Customers</div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-start space-y-5 text-left"
          >
            <span className="inline-flex items-center gap-1 px-3.5 py-1 rounded-full bg-[#F2E8D8] text-[#B88E3D] text-xs font-bold">
              🌸 ABOUT ME <span className="text-[10px]">♡</span>
            </span>

            <h2 className="font-serif text-3xl md:text-5xl font-bold text-[#132E27]">
              Hi, I&apos;m <span className="text-[#B88E3D] font-serif italic">Vaishnavi</span>
            </h2>

            <p className="text-gray-700 text-sm md:text-base leading-relaxed">
              A passionate artist who finds beauty in handmade creations. From intricate macramé knotwork, vibrant aesthetic bead art, to charming crochet flowers and customized hampers — everything I make is crafted with love.
            </p>

            <p className="text-gray-700 text-sm md:text-base leading-relaxed">
              My goal is to turn simple materials into meaningful keep-sakes that bring joy and add a touch of magic everyday life. ✨
            </p>
          </motion.div>
        </div>
      </section>


      {/* 💕 CUSTOMER LOVE TESTIMONIALS SECTION */}
      <section className="py-16 md:py-20 px-4 md:px-8 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#132E27] flex items-center justify-center gap-2">
            Customer Love <span className="text-[#C59B4E]">💕</span>
          </h2>
          <p className="text-gray-600 text-sm md:text-base mt-1">
            What our lovely customers say
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((review, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white p-6 rounded-2xl border border-[#E8DFC8] shadow-sm flex flex-col justify-between text-left relative"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-[#F2E8D8] text-[#132E27] flex items-center justify-center font-bold text-sm">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-[#132E27] text-sm">{review.name}</h4>
                    <div className="flex text-amber-400 text-xs">
                      {"★".repeat(review.rating)}
                    </div>
                  </div>
                </div>

                <p className="text-gray-700 text-xs md:text-sm leading-relaxed mb-4 italic">
                  &quot;{review.text}&quot;
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10">
          <button
            onClick={() => setShowReviewModal(true)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#C59B4E] text-[#132E27] text-xs md:text-sm font-bold hover:bg-[#F2E8D8] transition-colors"
          >
            Write a Review ⭐
          </button>
        </div>
      </section>


      {/* 📷 FOLLOW OUR JOURNEY SECTION */}
      <section className="py-16 md:py-20 bg-[#F5EFE4] border-t border-[#E8DFC8]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-10">
            <div className="text-center sm:text-left mb-4 sm:mb-0">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-[#132E27] flex items-center gap-2">
                <span>🌸</span> Follow Our Journey
              </h2>
              <p className="text-gray-600 text-xs md:text-sm mt-1">
                Behind the scenes, new creations &amp; happy moments
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    const image = window.prompt("Enter image URL (e.g. /rose.jpeg or https://...):");
                    if (!image || !image.trim()) return;
                    const title = window.prompt("Enter photo title:", "Handmade Creation") || "Handmade Creation";
                    const next = [...instagramGallery, { image: image.trim(), title: title.trim() }];
                    try {
                      localStorage.setItem("vaishi_journey_gallery", JSON.stringify(next));
                      window.location.reload();
                    } catch {}
                  }}
                  className="px-4 py-2 rounded-full bg-[#C59B4E] text-[#132E27] text-xs font-bold hover:bg-[#b58c41] transition-colors"
                >
                  + Add Photo
                </button>
              )}
              <a
                href="https://www.instagram.com/vaishi.crochets/?hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2 rounded-full bg-[#16342E] text-white text-xs font-bold hover:bg-[#102722] transition-colors"
              >
                Follow Us
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {instagramGallery.map((item, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.03 }}
                className="relative aspect-square rounded-2xl overflow-hidden border border-[#E8DFC8] shadow-sm group"
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="200px"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold">
                  {item.title}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* 🛡️ SERVICE PERKS BAR */}
      <section className="py-10 bg-white border-t border-[#E8DFC8]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-center">
          {servicePerks.map((perk, i) => (
            <div key={i} className="flex flex-col items-center justify-center p-3">
              <div className="mb-2">{perk.icon}</div>
              <span className="text-xs font-semibold text-[#132E27]">{perk.title}</span>
            </div>
          ))}
        </div>
      </section>




      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onSubmitReview={handleSubmitReview}
      />
    </div>
  );
}
