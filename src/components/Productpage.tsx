"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { auth } from "@/context/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { isAdminUser } from "@/utils/admin";
import axios from "axios";
import { Heart, ShieldCheck, Leaf, Award, Gift, Star, Headphones, ShoppingBag, ArrowRight } from "lucide-react";

interface Product {
  id: number | string;
  category: string;
  name: string;
  price: number;
  images: string[];
  desc: string;
  material: string;
  size: string;
  care: string;
}

interface UploadResponse {
  imageUrls: string[];
}

interface PromotionalProduct {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  gradient: string;
  link: string;
  badge: string;
  visible: boolean;
}

interface BestSellerProduct {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  gradient: string;
  link: string;
  badge: string;
  visible: boolean;
}

const createProductSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

const createProductUrl = (product: Product): string => {
  const slug = createProductSlug(product.name);
  return `/product/${product.id}-${slug}`;
};

const categoryIcons: { [key: string]: string } = {
  "Macramé": "🧵",
  "Beaded Art": "💎",
  "Keychains": "🔑",
  "Bags & Pouches": "👜",
  "Wall Hangings": "🖼️",
  "Jewelry": "💍",
  "Hair Clips": "💇‍♀️",
};

export default function Productpage() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const [likedProducts, setLikedProducts] = useState<string[]>([]);
  const [promotionalProducts, setPromotionalProducts] = useState<PromotionalProduct[]>([]);
  const [bestSellerProducts, setBestSellerProducts] = useState<BestSellerProduct[]>([]);
  const [formData, setFormData] = useState({
    category: "",
    name: "",
    price: "",
    images: [] as File[],
    desc: "",
    material: "",
    size: "",
    care: "",
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get<Product[]>('/api/products');
        setProducts(response.data);

        if (searchParams) {
          const catParam = searchParams.get('category');
          if (catParam) {
            if (catParam.toLowerCase() === 'all') {
              setSelectedCategory("All");
            } else {
              const decodedCat = decodeURIComponent(catParam).toLowerCase();
              const allCats = Array.from(new Set(response.data.map((p) => p.category)));
              const matched = allCats.find(c => c.toLowerCase().includes(decodedCat) || decodedCat.includes(c.toLowerCase()));
              if (matched) {
                setSelectedCategory(matched);
              }
            }
          }

          const productName = searchParams.get('product');
          if (productName) {
            const product = response.data.find(p => p.name === decodeURIComponent(productName));
            if (product) {
              setSelectedProduct(product);
              setActiveImage(0);
              setQuantity(1);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchParams]);

  useEffect(() => {
    const liked = JSON.parse(localStorage.getItem("likedProducts") || "[]");
    setLikedProducts(liked);
  }, []);

  useEffect(() => {
    const fetchPromotionalProducts = async () => {
      try {
        const response = await axios.get<PromotionalProduct[]>('/api/promotional');
        setPromotionalProducts(response.data);
      } catch (error) {
        console.error('Error fetching promotional products:', error);
      }
    };

    const fetchBestSellerProducts = async () => {
      try {
        const response = await axios.get<BestSellerProduct[]>('/api/best-sellers');
        setBestSellerProducts(response.data);
      } catch (error) {
        console.error('Error fetching best seller products:', error);
      }
    };

    fetchPromotionalProducts();
    fetchBestSellerProducts();
  }, []);

  const toggleLike = (productId: number | string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedLiked = likedProducts.includes(String(productId))
      ? likedProducts.filter((id) => id !== String(productId))
      : [...likedProducts, String(productId)];
    setLikedProducts(updatedLiked);
    localStorage.setItem("likedProducts", JSON.stringify(updatedLiked));
  };

  const addToPromotional = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const isAlreadyAdded = promotionalProducts.some(p => p.title === product.name);

    try {
      if (isAlreadyAdded) {
        if (!window.confirm(`Are you sure you want to remove "${product.name}" from promotional banner?`)) {
          return;
        }
        await axios.request({ method: 'DELETE', url: '/api/promotional', data: { title: product.name } });
        alert('Product removed from promotional banner successfully!');
        const response = await axios.get<PromotionalProduct[]>('/api/promotional');
        setPromotionalProducts(response.data);
      } else {
        const promotionalData = {
          title: product.name,
          subtitle: `₹${product.price}`,
          description: product.desc,
          image: product.images[0],
          gradient: "from-pink-300 via-rose-300 to-pink-300",
          link: createProductUrl(product),
          badge: product.category,
          visible: true,
        };
        await axios.post('/api/promotional', promotionalData);
        alert('Product added to promotional banner successfully!');
        const response = await axios.get<PromotionalProduct[]>('/api/promotional');
        setPromotionalProducts(response.data);
      }
    } catch (error) {
      console.error('Error updating promotional:', error);
      alert('Failed to update promotional banner.');
    }
  };

  const addToBestSellers = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const isAlreadyAdded = bestSellerProducts.some(p => p.title === product.name);

    try {
      if (isAlreadyAdded) {
        if (!window.confirm(`Are you sure you want to remove "${product.name}" from best sellers?`)) {
          return;
        }
        await axios.request({ method: 'DELETE', url: '/api/best-sellers', data: { title: product.name } });
        alert('Product removed from best sellers successfully!');
        const response = await axios.get<BestSellerProduct[]>('/api/best-sellers');
        setBestSellerProducts(response.data);
      } else {
        const bestSellerData = {
          title: product.name,
          subtitle: `₹${product.price}`,
          description: product.desc,
          image: product.images[0],
          gradient: "from-yellow-300 via-orange-300 to-red-300",
          link: createProductUrl(product),
          badge: product.category,
          visible: true,
        };
        await axios.post('/api/best-sellers', bestSellerData);
        alert('Product added to best sellers successfully!');
        const response = await axios.get<BestSellerProduct[]>('/api/best-sellers');
        setBestSellerProducts(response.data);
      }
    } catch (error) {
      console.error('Error updating best sellers:', error);
      alert('Failed to update best sellers.');
    }
  };

  const addToCart = (product: Product) => {
    const cart: (Product & { quantity: number })[] = JSON.parse(
      localStorage.getItem("cart") || "[]"
    );
    const existingIndex = cart.findIndex((item) => String(item.id) === String(product.id));

    if (existingIndex !== -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    setSelectedProduct(null);
    router.push("/cart");
  };

  const categories = Array.from(new Set(products.map((p) => p.category)));

  const handleEdit = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingProduct(product);
    setFormData({
      category: product.category,
      name: product.name,
      price: product.price.toString(),
      images: [],
      desc: product.desc,
      material: product.material,
      size: product.size,
      care: product.care,
    });
    setShowAddForm(true);
  };

  const handleDelete = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      try {
        await axios.delete(`/api/products?id=${product.id}`);
        alert('Product deleted successfully!');
        window.location.reload();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let imageUrls = editingProduct ? editingProduct.images : [];

      if (formData.images.length > 0) {
        const formDataUpload = new FormData();
        formData.images.forEach((file) => {
          formDataUpload.append('images', file);
        });

        const uploadResponse = await axios.post<UploadResponse>('/api/upload', formDataUpload, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        imageUrls = uploadResponse.data.imageUrls;
      }

      const productData = {
        ...(editingProduct && { id: editingProduct.id }),
        category: formData.category,
        name: formData.name,
        price: parseFloat(formData.price),
        images: imageUrls,
        desc: formData.desc,
        material: formData.material,
        size: formData.size,
        care: formData.care,
      };

      if (editingProduct) {
        await axios.put('/api/products', productData);
        alert('Product updated successfully!');
      } else {
        await axios.post('/api/products', productData);
        alert('Product added successfully!');
      }

      setFormData({
        category: "",
        name: "",
        price: "",
        images: [],
        desc: "",
        material: "",
        size: "",
        care: "",
      });
      setEditingProduct(null);
      setShowAddForm(false);
      window.location.reload();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF5ED] text-[#132E27] font-sans pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 pb-16">
        
        {/* 🌸 HERO HEADER SECTION */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto mb-14 md:mb-16"
        >
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#132E27] leading-[1.2]">
            Discover <br />
            <span className="text-[#E94D65] font-serif italic">Beautiful</span> <br />
            Creations That Inspire 🌸
          </h1>

          {/* Heart Flourish Divider */}
          <div className="flex items-center justify-center gap-2 text-[#E94D65] my-4">
            <span className="h-[1px] w-12 bg-rose-200"></span>
            <span className="text-xs">♡</span>
            <span className="h-[1px] w-12 bg-rose-200"></span>
          </div>

          <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-lg mx-auto my-4">
            Handcrafted with love, made to make every moment special.
          </p>

          {/* 3 Feature Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 mt-6 md:mt-8">
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-100/70 border border-rose-200/60 text-[#E94D65] text-xs font-semibold shadow-sm">
              💖 100% Handmade
            </span>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-100/70 border border-rose-200/60 text-[#E94D65] text-xs font-semibold shadow-sm">
              🎁 Custom Orders
            </span>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-100/70 border border-rose-200/60 text-[#E94D65] text-xs font-semibold shadow-sm">
              🚚 PAN India Delivery
            </span>
          </div>
        </motion.div>

        {/* ADMIN ACTION BAR */}
        {isAdminUser(currentUser) && (
          <div className="text-center mb-12">
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-[#16342E] hover:bg-[#102722] text-white px-7 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all duration-300 font-semibold text-sm"
            >
              ➕ Add New Product
            </button>
          </div>
        )}

        {/* CATEGORY SELECTOR TABS CONTAINER */}
        <div className="bg-white/70 backdrop-blur-md rounded-3xl p-3 sm:p-4 border border-[#E8DFC8]/70 shadow-sm max-w-4xl mx-auto mb-16 md:mb-20">
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                selectedCategory === "All"
                  ? "bg-[#E94D65] text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-rose-50 border border-rose-100/80"
              }`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-[#E94D65] text-white shadow-md"
                    : "bg-white text-gray-700 hover:bg-rose-50 border border-rose-100/80"
                }`}
              >
                {categoryIcons[cat] || "📦"} {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 🛍️ PRODUCT CATEGORY SECTIONS */}
        {categories
          .filter((cat) => selectedCategory === "All" || selectedCategory === cat)
          .map((cat, i) => (
            <motion.div
              key={cat}
              className="mb-20 md:mb-24 pt-4"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: i * 0.1 }}
              viewport={{ once: true }}
            >
              {/* Category Title Header */}
              <div className="flex items-center justify-between mb-8 md:mb-10 border-b border-[#E8DFC8] pb-4">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#132E27] flex items-center gap-2">
                  <span>{categoryIcons[cat] || "📦"}</span> {cat} Collection
                </h2>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-8">
                {products
                  .filter((p) => p.category === cat)
                  .map((product, idx) => (
                    <motion.div
                      key={product.id}
                      onClick={() => router.push(createProductUrl(product))}
                      className="group relative rounded-3xl bg-white border border-[#E8DFC8] shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between p-4 sm:p-5"
                      whileHover={{ y: -4 }}
                    >
                      {/* Top Badge (Bestseller / New) */}
                      <span className={`absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold border shadow-sm ${
                        idx % 2 === 0 ? "bg-amber-100 text-amber-900 border-amber-300" : "bg-rose-100 text-rose-800 border-rose-200"
                      }`}>
                        {idx % 2 === 0 ? "Best Seller" : "New Arrival"}
                      </span>

                      {/* Wishlist Like Button */}
                      <button
                        onClick={(e) => toggleLike(product.id, e)}
                        className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm ${
                          likedProducts.includes(String(product.id))
                            ? "bg-rose-500 text-white"
                            : "bg-white/90 backdrop-blur-sm text-gray-400 hover:text-rose-500 hover:bg-white"
                        }`}
                        aria-label="Wishlist"
                      >
                        <Heart
                          size={16}
                          className={likedProducts.includes(String(product.id)) ? "fill-white" : ""}
                        />
                      </button>

                      {/* Product Image Box */}
                      <div className="relative w-full h-44 sm:h-56 bg-[#FAF5ED] rounded-2xl p-3 flex items-center justify-center overflow-hidden mb-4">
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                          className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      {/* Admin Controls */}
                      {isAdminUser(currentUser) && (
                        <div className="flex gap-1.5 mb-3 justify-center">
                          <button
                            onClick={(e) => addToPromotional(product, e)}
                            className="p-1.5 rounded-full bg-emerald-500 text-white text-xs"
                            title="Add to Promo"
                          >
                            📢
                          </button>
                          <button
                            onClick={(e) => addToBestSellers(product, e)}
                            className="p-1.5 rounded-full bg-amber-500 text-white text-xs"
                            title="Add to Bestsellers"
                          >
                            ⭐
                          </button>
                          <button
                            onClick={(e) => handleEdit(product, e)}
                            className="p-1.5 rounded-full bg-purple-500 text-white text-xs"
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={(e) => handleDelete(product, e)}
                            className="p-1.5 rounded-full bg-red-500 text-white text-xs"
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </div>
                      )}

                      {/* Product Details Content */}
                      <div className="text-center flex flex-col justify-between flex-1">
                        <div>
                          <h3 className="text-xs sm:text-base font-bold text-[#132E27] mb-1.5 group-hover:text-[#E94D65] transition-colors line-clamp-1">
                            {product.name}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-gray-500 line-clamp-1 mb-3">
                            {product.desc}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-gray-100 mt-2">
                          <div className="font-bold text-[#E94D65] text-sm sm:text-lg mb-2.5">
                            ₹{product.price}
                          </div>

                          <Link
                            href={createProductUrl(product)}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center justify-center gap-1 w-full py-2 px-4 rounded-full border border-rose-300 text-[#E94D65] hover:bg-rose-50 text-xs font-bold transition-colors shadow-sm"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </motion.div>
          ))}


        {/* 🍃 4 FEATURE PERKS BOX */}
        <section className="my-16 md:my-20">
          <div className="bg-rose-50/70 border border-rose-100 rounded-3xl p-6 sm:p-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center shadow-sm">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-[#E94D65] flex items-center justify-center mb-3">
                <Leaf size={22} />
              </div>
              <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Eco-friendly Materials</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Sustainable quality</p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-[#E94D65] flex items-center justify-center mb-3">
                <ShieldCheck size={22} />
              </div>
              <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Premium Quality</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Crafted with care</p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-[#E94D65] flex items-center justify-center mb-3">
                <Gift size={22} />
              </div>
              <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Perfect for Gifting</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Special packaging</p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-[#E94D65] flex items-center justify-center mb-3">
                <Star size={22} />
              </div>
              <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Loved by Customers</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">5-star rating</p>
            </div>
          </div>
        </section>


        {/* 🎁 LOOKING FOR SOMETHING SPECIAL BANNER CARD */}
        <section className="my-16 md:my-20">
          <div className="bg-[#16342E] rounded-3xl p-6 sm:p-10 border border-[#16342E] shadow-xl flex flex-col sm:flex-row items-center justify-between gap-8 text-white">
            <div className="flex flex-col items-start text-left space-y-3 max-w-md">
              <h3 className="font-serif text-2xl sm:text-4xl font-bold text-[#FAF5ED]">
                Looking for <span className="text-[#C59B4E]">Something</span> Special?
              </h3>
              <p className="text-[#FAF5ED]/80 text-xs sm:text-sm leading-relaxed">
                Get personalized handcrafted gifts made just for your loved ones with customized colors & designs.
              </p>
              <div className="pt-2">
                <Link
                  href="/custom-order"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C59B4E] hover:bg-[#B88E3D] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105"
                >
                  Design Custom Order
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="relative w-44 h-36 sm:w-56 sm:h-44 rounded-2xl overflow-hidden shadow-md flex-shrink-0">
              <Image
                src="/potli.jpeg"
                alt="Personalized Gifts"
                fill
                sizes="250px"
                className="object-cover"
              />
            </div>
          </div>
        </section>


        {/* 💖 WHY SHOP WITH US? SECTION */}
        <section className="my-16 md:my-24 text-center max-w-4xl mx-auto">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#132E27] mb-1">
            Why Shop With Us?
          </h2>
          <div className="text-rose-400 text-xs mb-8">♡</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
            <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-rose-100 text-[#E94D65] flex items-center justify-center flex-shrink-0">
                <Heart size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">Made with Love</h4>
                <p className="text-xs text-gray-500 leading-relaxed mt-1">
                  Every piece is crafted with passion and attention to detail.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-rose-100 text-[#E94D65] flex items-center justify-center flex-shrink-0">
                <Award size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">Unique &amp; Exclusive</h4>
                <p className="text-xs text-gray-500 leading-relaxed mt-1">
                  One-of-a-kind handcrafted creations you won&apos;t find anywhere.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-rose-100 text-[#E94D65] flex items-center justify-center flex-shrink-0">
                <Headphones size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">Support Small Business</h4>
                <p className="text-xs text-gray-500 leading-relaxed mt-1">
                  Your purchase helps a small business grow and dream bigger.
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-rose-100 text-[#E94D65] flex items-center justify-center flex-shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">Secure Shopping</h4>
                <p className="text-xs text-gray-500 leading-relaxed mt-1">
                  Safe payments and easy return policy.
                </p>
              </div>
            </div>
          </div>
        </section>


        {/* 💬 HAVE QUESTIONS? WHATSAPP BOX */}
        <section className="my-16 text-center">
          <div className="bg-emerald-50/80 border border-emerald-200/60 rounded-3xl p-6 sm:p-10 max-w-lg mx-auto shadow-sm">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#132E27] mb-1">
              Have Questions?
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-6">
              We&apos;re here to help you!
            </p>
            <a
              href="https://wa.me/917722893524?text=Hi!%20I%20have%20questions%20about%20your%20handmade%20products"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white font-bold text-xs sm:text-sm shadow-md transition-colors"
            >
              💬 Chat on WhatsApp
            </a>
          </div>
        </section>

      </div>

      {/* 📦 PRODUCT DETAILS MODAL */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 overflow-y-auto max-h-[90vh] shadow-2xl border border-rose-100"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-50 text-gray-400 hover:text-gray-700 text-2xl font-bold bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center"
              >
                ×
              </button>

              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex-1">
                  <div className="relative rounded-2xl overflow-hidden w-full h-72 sm:h-80 bg-rose-50/40 p-4 flex items-center justify-center">
                    <Image
                      src={selectedProduct!.images[activeImage]}
                      alt={selectedProduct!.name}
                      fill
                      className="object-contain"
                    />
                  </div>

                  <div className="flex justify-center mt-3 gap-2 flex-wrap">
                    {selectedProduct!.images.map((img, i) => (
                      <div
                        key={i}
                        onClick={() => setActiveImage(i)}
                        className={`relative w-14 h-14 rounded-xl overflow-hidden cursor-pointer border-2 ${
                          activeImage === i ? "border-rose-500 scale-105" : "border-gray-200 opacity-70"
                        }`}
                      >
                        <Image src={img} alt="thumb" fill className="object-cover" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 flex flex-col justify-between text-left">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedProduct!.name}
                    </h2>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                      {selectedProduct!.desc}
                    </p>

                    <div className="bg-rose-50/50 rounded-xl p-4 border border-rose-100 mb-4 text-xs text-gray-700 space-y-1.5">
                      <p><strong>Material:</strong> {selectedProduct!.material}</p>
                      <p><strong>Size:</strong> {selectedProduct!.size}</p>
                      <p><strong>Care:</strong> {selectedProduct!.care}</p>
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-xs font-semibold text-gray-700">Quantity:</span>
                      <div className="flex items-center border rounded-lg bg-white">
                        <button
                          onClick={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
                          className="px-2.5 py-0.5 text-sm font-bold text-rose-600"
                        >
                          −
                        </button>
                        <span className="px-3 text-xs font-semibold">{quantity}</span>
                        <button
                          onClick={() => setQuantity((q) => q + 1)}
                          className="px-2.5 py-0.5 text-sm font-bold text-rose-600"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <p className="text-xl font-bold text-[#E94D65]">
                      ₹{selectedProduct!.price * quantity}
                    </p>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Link
                      href={`/order?product=${encodeURIComponent(
                        selectedProduct!.name
                      )}&price=${selectedProduct!.price}&qty=${quantity}&image=${encodeURIComponent(
                        selectedProduct!.images[0]
                      )}&productUrl=${encodeURIComponent(createProductUrl(selectedProduct!))}`}
                      className="bg-[#E94D65] hover:bg-[#d63f57] text-white px-6 py-2.5 rounded-full text-xs font-bold text-center flex-1 transition-colors"
                    >
                      Buy Now
                    </Link>

                    <button
                      onClick={() => addToCart(selectedProduct!)}
                      className="border border-[#E94D65] text-[#E94D65] hover:bg-rose-50 px-6 py-2.5 rounded-full text-xs font-bold flex-1 transition-colors"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ➕ ADD/EDIT PRODUCT FORM MODAL */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 overflow-y-auto max-h-[90vh] shadow-2xl border border-rose-100"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <button
                onClick={() => setShowAddForm(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center"
              >
                ×
              </button>

              <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-xl"
                      required
                    >
                      <option value="">Select a category</option>
                      <option value="Macramé">Macramé</option>
                      <option value="Beaded Art">Beaded Art</option>
                      <option value="Keychains">Keychains</option>
                      <option value="Bags & Pouches">Bags & Pouches</option>
                      <option value="Wall Hangings">Wall Hangings</option>
                      <option value="Jewelry">Jewelry</option>
                      <option value="Hair Clips">Hair Clips</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-xl"
                      placeholder="Product name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-xl"
                    placeholder="299"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Product Images</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      const newFiles = Array.from(e.target.files || []);
                      setFormData({ ...formData, images: [...formData.images, ...newFiles] });
                    }}
                    className="w-full px-3 py-2 text-sm border rounded-xl"
                    required={!editingProduct}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.desc}
                    onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-xl"
                    rows={3}
                    placeholder="Product description..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Material</label>
                    <input
                      type="text"
                      value={formData.material}
                      onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-xl"
                      placeholder="Cotton cord"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Size</label>
                    <input
                      type="text"
                      value={formData.size}
                      onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-xl"
                      placeholder="10cm x 6cm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Care</label>
                    <input
                      type="text"
                      value={formData.care}
                      onChange={(e) => setFormData({ ...formData, care: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-xl"
                      placeholder="Gentle wipe"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="bg-[#E94D65] text-white px-6 py-2.5 rounded-full text-xs font-bold flex-1"
                  >
                    {editingProduct ? "Update Product" : "Add Product"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingProduct(null);
                    }}
                    className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-full text-xs font-bold flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
