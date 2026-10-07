"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import axios from "axios";
import { Heart, ShieldCheck, RotateCcw, PackageCheck, Truck, Award } from "lucide-react";
import ReviewModal from "./ReviewModal";

export default function HomePage() {
  const [reviews, setReviews] = useState<Array<{ text: string; name: string; rating: number; date: string; avatar?: string }>>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [wishlist, setWishlist] = useState<number[]>([]);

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

  // Categories list
  const categories = [
    { title: "Crochet Flowers", image: "/cat_crochet.jpg", link: "/product?category=crochet" },
    { title: "Macramé Bags", image: "/Bag.jpeg", link: "/product?category=bags" },
    { title: "Embroidery & Hair Clips", image: "/Butterflies.jpeg", link: "/product?category=clips" },
    { title: "Keychains & Charms", image: "/beadskeychain.jpeg", link: "/product?category=keychains" },
    { title: "Gift Hampers", image: "/potli.jpeg", link: "/product?category=hampers" },
    { title: "Rakhi Collection", image: "/bracelet.jpeg", link: "/product?category=rakhi" },
  ];

  // Best Sellers list
  const bestSellersList = [
    {
      id: 1,
      title: "Crochet Tulip Bouquet",
      rating: 5.0,
      reviewsCount: 48,
      price: "₹599",
      image: "/hero_crochet_flowers.jpg",
      badge: "Bestseller",
      badgeColor: "bg-amber-100 text-amber-900 border-amber-300",
    },
    {
      id: 2,
      title: "Handmade Embroidered Hair Clip",
      rating: 4.9,
      reviewsCount: 38,
      price: "₹89",
      image: "/Butterflies.jpeg",
      badge: "New",
      badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-300",
    },
    {
      id: 3,
      title: "Crochet Sunflower",
      rating: 5.0,
      reviewsCount: 52,
      price: "₹120",
      image: "/rose.jpeg",
      badge: "Bestseller",
      badgeColor: "bg-amber-100 text-amber-900 border-amber-300",
    },
    {
      id: 4,
      title: "Macramé Keychain",
      rating: 4.8,
      reviewsCount: 15,
      price: "₹129",
      image: "/Keychain.jpeg",
      badge: "New",
      badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-300",
    },
  ];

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
    { image: "/rose.jpeg", title: "Crochet Sunflower" },
    { image: "/Bag.jpeg", title: "Macrame Bag" },
    { image: "/hero_crochet_flowers.jpg", title: "Tulip Bouquet" },
    { image: "/beadskeychain.jpeg", title: "Beaded Charms" },
    { image: "/minicharm.jpeg", title: "Mini Charms" },
    { image: "/potli.jpeg", title: "Gift Potli" },
  ];

  return (
    <div className="bg-[#FAF5ED] text-[#132E27] font-sans">
      
      {/* 🌸 HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF5ED] via-[#F6EFE3] to-[#FAF5ED] pt-4 pb-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col items-start space-y-6 text-left"
          >
            {/* Tag Badge */}
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F2E8D8] border border-[#E0D4BB] text-[#B88E3D] text-xs md:text-sm font-bold tracking-wide">
              <span>💖</span> MADE WITH LOVE, JUST FOR YOU <span className="text-xs">♡</span>
            </span>

            {/* Hero Heading */}
            <h1 className="font-serif text-4xl md:text-6xl lg:text-6xl font-bold tracking-tight text-[#132E27] leading-[1.15]">
              Handcrafted <br className="hidden sm:inline" />
              Gifts Made <br className="hidden sm:inline" />
              with <span className="relative text-[#B88E3D] inline-block font-serif italic">
                Love
                <svg className="absolute -bottom-1 left-0 w-full h-3 text-[#C59B4E]/40" viewBox="0 0 100 20" preserveAspectRatio="none">
                  <path d="M0 15 Q 50 0, 100 15" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
              </span> <span className="text-[#B88E3D] text-3xl md:text-5xl inline-block ml-1">♡</span>
            </h1>

            {/* Subtitle Description */}
            <p className="text-gray-700 text-base md:text-lg max-w-lg leading-relaxed font-normal">
              Crochet flowers, macramé bags, embroidery, keychains &amp; more — everything handmade to make your moments special.
            </p>

            {/* Call to Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/product"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#16342E] text-white font-medium text-sm md:text-base hover:bg-[#102722] shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
              >
                Shop Collection
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">
                  →
                </span>
              </Link>

              <Link
                href="/custom-order"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#132E27] border border-[#C59B4E] font-semibold text-sm md:text-base hover:bg-[#F2E8D8] transition-all duration-300 shadow-sm"
              >
                Custom Order Studio
                <span className="w-5 h-5 rounded-full bg-[#C59B4E] text-[#132E27] flex items-center justify-center text-[10px] font-bold">
                  🌿
                </span>
              </Link>
            </div>

            {/* Trust Highlights Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 w-full border-t border-[#E8DFC8]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#F2E8D8] flex items-center justify-center text-[#132E27] text-sm font-bold">
                  💖
                </div>
                <span className="text-xs text-gray-800 font-medium">100% Handmade</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#F2E8D8] flex items-center justify-center text-[#132E27] text-sm font-bold">
                  💎
                </div>
                <span className="text-xs text-gray-800 font-medium">Premium Quality</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#F2E8D8] flex items-center justify-center text-[#132E27] text-sm font-bold">
                  🎁
                </div>
                <span className="text-xs text-gray-800 font-medium">Customized Gifts</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#F2E8D8] flex items-center justify-center text-[#132E27] text-sm font-bold">
                  🚚
                </div>
                <span className="text-xs text-gray-800 font-medium">Pan India Shipping</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative flex items-center justify-center"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white p-2.5 max-w-md w-full">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden">
                <Image
                  src="/hero_crochet_flowers.jpg"
                  alt="Handcrafted Crochet Bouquet"
                  fill
                  sizes="(max-width: 768px) 100vw, 500px"
                  className="object-cover hover:scale-105 transition-transform duration-700"
                  priority
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>


      {/* 🌼 SHOP BY CATEGORY SECTION */}
      <section className="py-16 md:py-20 px-4 md:px-8 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#132E27] mb-2">
            Shop by Category
          </h2>
          <p className="text-gray-600 text-sm md:text-base">
            Explore our most-loved handmade collections
          </p>
        </motion.div>

        {/* Categories Circle Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 md:gap-8">
          {categories.map((category, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <Link href={category.link} className="group flex flex-col items-center">
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-[#F2E8D8] p-2 border border-[#E0D4BB] shadow-sm group-hover:shadow-md group-hover:border-[#C59B4E] transition-all duration-300 mb-3 flex items-center justify-center">
                  <div className="relative w-full h-full rounded-full overflow-hidden">
                    <Image
                      src={category.image}
                      alt={category.title}
                      fill
                      sizes="144px"
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
                <span className="font-semibold text-xs sm:text-sm text-[#132E27] group-hover:text-[#C59B4E] transition-colors text-center px-1">
                  {category.title}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* View All Collections Button */}
        <div className="mt-12">
          <Link
            href="/product"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#C59B4E] text-[#132E27] text-sm font-bold hover:bg-[#F2E8D8] transition-colors"
          >
            View All Collections
            <span className="w-5 h-5 rounded-full bg-[#C59B4E] text-[#132E27] flex items-center justify-center text-xs">
              →
            </span>
          </Link>
        </div>
      </section>


      {/* ✨ BEST SELLERS SECTION */}
      <section className="py-16 md:py-20 bg-[#F5EFE4] border-y border-[#E8DFC8]">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#132E27] flex items-center gap-2">
                Best Sellers <span className="text-xl">✨</span>
              </h2>
              <p className="text-gray-600 text-sm md:text-base mt-1">
                Handpicked favorites, just for you
              </p>
            </div>
            <Link
              href="/product"
              className="text-xs md:text-sm font-bold text-[#132E27] hover:text-[#C59B4E] flex items-center gap-1 transition-colors"
            >
              View all <span className="text-xs">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellersList.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-2xl border border-[#E8DFC8] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col group relative"
              >
                <div className="relative aspect-square w-full bg-[#FAF5ED] p-4 overflow-hidden">
                  <span className={`absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${item.badgeColor}`}>
                    {item.badge}
                  </span>

                  <button
                    onClick={() => toggleWishlist(item.id)}
                    className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-400 hover:text-rose-500 transition-colors shadow-sm"
                    aria-label="Wishlist"
                  >
                    <Heart
                      size={16}
                      className={wishlist.includes(item.id) ? "fill-rose-500 text-rose-500" : ""}
                    />
                  </button>

                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 300px"
                    className="object-cover rounded-xl group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-[#132E27] text-sm md:text-base mb-1 group-hover:text-[#C59B4E] transition-colors">
                      {item.title}
                    </h3>
                    
                    <div className="flex items-center gap-1.5 text-xs text-amber-500 mb-3">
                      <div className="flex text-amber-400">
                        {"★".repeat(Math.floor(item.rating))}
                      </div>
                      <span className="font-semibold text-gray-700">({item.reviewsCount})</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <span className="font-bold text-[#132E27] text-base md:text-lg">
                      {item.price}
                    </span>

                    <div className="flex items-center gap-2">
                      <Link
                        href="/product"
                        className="px-4 py-1.5 rounded-full bg-[#16342E] hover:bg-[#102722] text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1"
                      >
                        Add to Cart
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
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

            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#16342E] hover:bg-[#102722] text-white text-sm font-bold shadow-md transition-colors"
              >
                Read My Story
                <span className="text-xs">→</span>
              </Link>
            </div>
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
            <a
              href="https://www.instagram.com/vaishi2059/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 rounded-full bg-[#16342E] text-white text-xs font-bold hover:bg-[#102722] transition-colors"
            >
              Follow Us
            </a>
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


      {/* 💬 FLOATING WHATSAPP BUTTON */}
      <motion.a
        href="https://wa.me/917722893524?text=Hi!%20I%27m%20interested%20in%20your%20handmade%20products%20%E2%9C%A8"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#C59B4E] hover:bg-[#b0873a] text-[#132E27] rounded-full flex items-center justify-center shadow-2xl transition-all duration-300"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Chat on WhatsApp"
      >
        <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      </motion.a>

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onSubmitReview={handleSubmitReview}
      />
    </div>
  );
}
